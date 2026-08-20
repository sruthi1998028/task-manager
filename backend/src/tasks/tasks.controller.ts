import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard) // every route below requires a valid JWT
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  create(
    @Req() req: any,
    @Body() dto: CreateTaskDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.tasksService.create(req.user.userId, req.user.email, dto, file);
  }

  @Get()
  findAll(@Req() req: any, @Query() query: QueryTaskDto) {
    return this.tasksService.findAll(req.user.userId, query);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    return this.tasksService.findOne(req.user.userId, id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.tasksService.update(req.user.userId, req.user.email, id, dto, file);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.tasksService.remove(req.user.userId, id);
  }
}
