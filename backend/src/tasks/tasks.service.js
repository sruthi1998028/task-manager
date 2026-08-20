"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const task_schema_1 = require("./schemas/task.schema");
const email_service_1 = require("../email/email.service");
const upload_service_1 = require("../upload/upload.service");
const weather_service_1 = require("../weather/weather.service");
let TasksService = class TasksService {
    constructor(taskModel, emailService, uploadService, weatherService) {
        this.taskModel = taskModel;
        this.emailService = emailService;
        this.uploadService = uploadService;
        this.weatherService = weatherService;
    }
    async create(userId, userEmail, dto, file) {
        const attachments = [];
        if (file) {
            const uploaded = await this.uploadService.uploadFile(file);
            attachments.push(uploaded);
        }
        const task = await this.taskModel.create({
            ...dto,
            user: new mongoose_2.Types.ObjectId(userId),
            attachments,
        });
        this.emailService
            .sendTaskCreatedEmail(userEmail, task.title)
            .catch((err) => console.error('Task-created email failed:', err.message));
        return this.attachWeather(task);
    }
    async findAll(userId, query) {
        const filter = { user: new mongoose_2.Types.ObjectId(userId) };
        if (query.status)
            filter.status = query.status;
        if (query.priority)
            filter.priority = query.priority;
        if (query.dueDateFrom || query.dueDateTo) {
            filter.dueDate = {};
            if (query.dueDateFrom)
                filter.dueDate.$gte = new Date(query.dueDateFrom);
            if (query.dueDateTo)
                filter.dueDate.$lte = new Date(query.dueDateTo);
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
    async findOne(userId, id) {
        const task = await this.getOwnedTaskOrThrow(userId, id);
        return this.attachWeather(task);
    }
    async update(userId, userEmail, id, dto, file) {
        const task = await this.getOwnedTaskOrThrow(userId, id);
        const wasAlreadyDone = task.status === task_schema_1.TaskStatus.DONE;
        if (file) {
            const uploaded = await this.uploadService.uploadFile(file);
            task.attachments.push(uploaded);
        }
        Object.assign(task, dto);
        await task.save();
        if (!wasAlreadyDone && task.status === task_schema_1.TaskStatus.DONE) {
            this.emailService
                .sendTaskDoneEmail(userEmail, task.title)
                .catch((err) => console.error('Task-done email failed:', err.message));
        }
        return this.attachWeather(task);
    }
    async remove(userId, id) {
        const task = await this.getOwnedTaskOrThrow(userId, id);
        await task.deleteOne();
        return { deleted: true, id };
    }
    async getOwnedTaskOrThrow(userId, id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.NotFoundException('Task not found');
        }
        const task = await this.taskModel.findById(id).exec();
        if (!task) {
            throw new common_1.NotFoundException('Task not found');
        }
        if (task.user.toString() !== userId) {
            throw new common_1.ForbiddenException('You do not have access to this task');
        }
        return task;
    }
    async attachWeather(task) {
        const plain = task.toObject();
        if (task.location) {
            plain.weather = await this.weatherService.getCurrentWeather(task.location);
        }
        else {
            plain.weather = null;
        }
        return plain;
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(task_schema_1.Task.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        email_service_1.EmailService,
        upload_service_1.UploadService,
        weather_service_1.WeatherService])
], TasksService);
