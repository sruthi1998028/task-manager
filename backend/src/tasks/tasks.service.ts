import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { EmailService } from '../email/email.service';
import { UploadService } from '../upload/upload.service';
import { WeatherService } from '../weather/weather.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    private emailService: EmailService,
    private uploadService: UploadService,
    private weatherService: WeatherService,
  ) {}

  async create(userId: string, userEmail: string, dto: CreateTaskDto, file?: Express.Multer.File) {
    const attachments: { url: string; publicId: string; fileName: string }[] = [];
    if (file) {
      const uploaded = await this.uploadService.uploadFile(file);
      attachments.push(uploaded);
    }

    const task = await this.taskModel.create({
      ...dto,
      user: new Types.ObjectId(userId),
      attachments,
    });

    // Confirmation email on creation — non-blocking.
    this.emailService
      .sendTaskCreatedEmail(userEmail, task.title)
      .catch((err) => console.error('Task-created email failed:', err.message));

    return this.attachWeather(task);
  }

  async findAll(userId: string, query: QueryTaskDto) {
    const filter: FilterQuery<TaskDocument> = { user: new Types.ObjectId(userId) };

    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;
    if (query.dueDateFrom || query.dueDateTo) {
      filter.dueDate = {};
      if (query.dueDateFrom) filter.dueDate.$gte = new Date(query.dueDateFrom);
      if (query.dueDateTo) filter.dueDate.$lte = new Date(query.dueDateTo);
    }
    if (query.search) {
      filter.title = { $regex: query.search, $options: 'i' };
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

    const [items, total] = await Promise.all([
      this.taskModel
        .find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(filter),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async findOne(userId: string, id: string) {
    const task = await this.getOwnedTaskOrThrow(userId, id);
    return this.attachWeather(task);
  }

  async update(
    userId: string,
    userEmail: string,
    id: string,
    dto: UpdateTaskDto,
    file?: Express.Multer.File,
  ) {
    const task = await this.getOwnedTaskOrThrow(userId, id);
    const wasAlreadyDone = task.status === TaskStatus.DONE;

    if (file) {
      const uploaded = await this.uploadService.uploadFile(file);
      task.attachments.push(uploaded as any);
    }

    Object.assign(task, dto);
    await task.save();

    // Notification email exactly when a task transitions INTO "done".
    if (!wasAlreadyDone && task.status === TaskStatus.DONE) {
      this.emailService
        .sendTaskDoneEmail(userEmail, task.title)
        .catch((err) => console.error('Task-done email failed:', err.message));
    }

    return this.attachWeather(task);
  }

  async remove(userId: string, id: string) {
    const task = await this.getOwnedTaskOrThrow(userId, id);
    await task.deleteOne();
    return { deleted: true, id };
  }

  private async getOwnedTaskOrThrow(userId: string, id: string): Promise<TaskDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Task not found');
    }
    const task = await this.taskModel.findById(id).exec();
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (task.user.toString() !== userId) {
      // Tasks are private per user — never leak existence of another user's task.
      throw new ForbiddenException('You do not have access to this task');
    }
    return task;
  }

  private async attachWeather(task: TaskDocument) {
    const plain = task.toObject();
    if (task.location) {
      plain.weather = await this.weatherService.getCurrentWeather(task.location);
    } else {
      plain.weather = null;
    }
    return plain;
  }
}
