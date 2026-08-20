import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Applied to any controller/route that requires a logged-in user.
// Usage: @UseGuards(JwtAuthGuard)
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
