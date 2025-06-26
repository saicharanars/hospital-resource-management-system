import { Router } from 'express';
import {
  asyncHandler,
  createUser,
  signinUser,
  validateRequest,
  verifyquery,
} from '@/hrms-server/common';
import { logout, refreshToken, signin, signup, verify } from './user.controller';

const userroute: Router = Router();

userroute.post(
  '/signup',
  validateRequest({ body: createUser }),
  asyncHandler(signup)
);
userroute.post(
  '/signin',
  validateRequest({ body: signinUser }),
  asyncHandler(signin)
);
userroute.get(
  '/verify',
  validateRequest({ query: verifyquery }),
  asyncHandler(verify)
);
userroute.post('/refresh', asyncHandler(refreshToken));
userroute.get('/logout', asyncHandler(logout));
export default userroute;
