import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true });

export const config = {
  phoneNumber: process.env.PHONE_NUMBER || '',
  language: (process.env.LANGUAGE || 'en') as 'en' | 'es' | 'pt',
};
