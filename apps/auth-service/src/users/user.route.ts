import { Router } from 'express';
import {
  asyncHandler,
  createUser,
  forgetpasswordbody,
  resetpasswordbody,
  signinUser,
  updatepasswordparams,
  validateRequest,
  verifyquery,
} from '@/hrms-server/common';
import { forgotPassword, google, googlecallback, logout, refreshToken, resetPassword, signin, signup, updatePassword, verify } from './user.controller';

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
userroute.post('/forgotpassword',validateRequest({
  body:forgetpasswordbody
}), asyncHandler(forgotPassword))
userroute.post('/resetpassword/:forgotpasswordid',validateRequest({
  body:resetpasswordbody
}), asyncHandler(resetPassword))
userroute.get('/updatepassword/:updatepasswordid',validateRequest({
  params:updatepasswordparams
}), asyncHandler(updatePassword))
userroute.get('/google',asyncHandler(google))
userroute.get('/google/callback',asyncHandler(googlecallback))

export default userroute;
