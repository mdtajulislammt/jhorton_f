import { Controller, Get, Param, HttpException, HttpStatus } from '@nestjs/common';
import { listActiveBrands, getBrandStorefront, BrandNotFoundError } from '../../server/brands';

@Controller('brands')
export class BrandsController {
  @Get()
  async getBrands() {
    const items = await listActiveBrands();
    return {
      success: true,
      data: { items },
      message: 'Active brands retrieved successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Get(':slug')
  async getBrandStorefront(@Param('slug') slug: string) {
    try {
      const storefront = await getBrandStorefront(slug);
      return {
        success: true,
        data: storefront,
        message: 'Brand storefront retrieved successfully',
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      if (error instanceof BrandNotFoundError) {
        throw new HttpException(
          { code: 'NOT_FOUND', message: error.message },
          HttpStatus.NOT_FOUND
        );
      }
      throw error;
    }
  }
}

