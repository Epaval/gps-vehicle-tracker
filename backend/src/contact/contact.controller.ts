import { Controller, Post, Body } from '@nestjs/common';
import { ContactService, ContactDto } from './contact.service';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  async submitContact(@Body() dto: ContactDto) {
    return this.contactService.submitContact(dto);
  }
}