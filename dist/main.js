import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        instrument: ObserveInstrument,
    });
    app.enableCors({ origin: true, credentials: true });
    app.setGlobalPrefix('api');
    await app.listen(process.env.PORT ?? 3000);
    console.log(`Ticket.uz API: http://localhost:${process.env.PORT ?? 3000}/api`);
}
await bootstrap();
//# sourceMappingURL=main.js.map