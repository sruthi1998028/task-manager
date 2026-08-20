"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = class EmailService {
    constructor() {
        this.logger = new common_1.Logger('EmailService');
        this.transporter = null;
        if ((process.env.EMAIL_PROVIDER || 'resend') === 'smtp') {
            this.transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT) || 587,
                secure: false,
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS,
                },
            });
        }
    }
    async send(to, subject, html) {
        const from = process.env.EMAIL_FROM || 'Task Manager <onboarding@resend.dev>';
        if (!process.env.RESEND_API_KEY && !this.transporter) {
            this.logger.warn(`Email not sent (no provider configured). To: ${to} | Subject: ${subject}`);
            return;
        }
        if (this.transporter) {
            await this.transporter.sendMail({ from, to, subject, html });
            this.logger.log(`Email sent via SMTP to ${to}: ${subject}`);
            return;
        }
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ from, to, subject, html }),
        });
        if (!res.ok) {
            const body = await res.text();
            throw new Error(`Resend API error (${res.status}): ${body}`);
        }
        this.logger.log(`Email sent via Resend to ${to}: ${subject}`);
    }
    async sendWelcomeEmail(to, name) {
        await this.send(to, 'Welcome to Task Manager', `<h2>Hi ${name},</h2><p>Your account was created successfully. Start adding tasks to your dashboard!</p>`);
    }
    async sendTaskCreatedEmail(to, taskTitle) {
        await this.send(to, `Task created: ${taskTitle}`, `<h2>New task created</h2><p>Your task "<strong>${taskTitle}</strong>" was created successfully.</p>`);
    }
    async sendTaskDoneEmail(to, taskTitle) {
        await this.send(to, `Task completed: ${taskTitle}`, `<h2>Nicely done! 🎉</h2><p>You marked "<strong>${taskTitle}</strong>" as done.</p>`);
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], EmailService);
