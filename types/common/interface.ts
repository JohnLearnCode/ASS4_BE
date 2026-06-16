import { Request } from 'express';
import { Types } from 'mongoose';

/**
 * Common Interfaces - Shared across modules
 */

// Base Entity Interface
export interface BaseEntity {
  _id: Types.ObjectId;
}

