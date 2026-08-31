import { Controller, Post, Body, UseInterceptors, UploadedFiles, Req, Get } from '@nestjs/common';
// ... (los demás imports que ya tienes)

@Controller('vehicles')
export class VehiclesController {
  // ... (el constructor y el método create que ya tienes)

  // ✅ AGREGA ESTE NUEVO MÉTODO:
  @Get('my-vehicles')
  async findAllByUser(@Req() req: any) {
    const userId = req.user?.id || '5d1e0a02-21b8-4589-ac14-aed5708da0cd'; // TEMPORAL
    return this.vehiclesService.findAllByUser(userId);
  }
}