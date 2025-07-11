import { z } from 'zod';
import {
  createappointment,
  appointmentid,
  updateappointment,
  appointment,
  getappointments,
  createdoctoravailabilty,
  getAvailabilitydoctorbydate,
  updateAvailabilitydoctorbydate,
  deleteAvailabilitydoctorbydate,
  doctoravailabilty,
  validationErrorSchema,
  getappointmentdoctor,
  pagination,
} from '@/hrms-server/common';
export const apiErrorSchema = z.object({
  message: z.string(),
  errorCode: z.string(),
  statusCode: z.number(),
});

const serviceUnavailableSchema = z.object({
  error: z.string(),
  service: z.string(),
});

export const standardErrors = {
  400: {
    description: 'Validation Error (Input or Logic)',
    content: {
      'application/json': {
        // Could be Zod middleware error OR ValidationError class
        schema: z.union([validationErrorSchema, apiErrorSchema]),
      },
    },
  },
  401: {
    description: 'Unauthorized - Authentication required',
    content: {
      'application/json': { schema: apiErrorSchema },
    },
  },
  403: {
    description: 'Forbidden - Access denied',
    content: {
      'application/json': { schema: apiErrorSchema },
    },
  },
  500: {
    description: 'Internal Server Error',
    content: {
      'application/json': { schema: apiErrorSchema },
    },
  },
  504: {
    description: 'Service Temporarily Unavailable',
    content: {
      'application/json': { schema: serviceUnavailableSchema },
    },
  },
};

export const appointmentPaths = {
  '/appointments/create': {
    post: {
      summary: 'Create a new appointment',
      tags: ['Appointment'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: createappointment },
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'Appointment created successfully',
          content: {
            'application/json': { schema: appointment },
          },
          500: {
            description:
              'Doctor Appointment creation failed: database returned no data',
            content: {
              'application/json': { schema: apiErrorSchema },
            },
          },
        },
      },
    },
  },

  '/appointments/find': {
    post: {
      summary: 'Find appointment by ID',
      tags: ['Appointment'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: appointmentid },
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'Appointment details',
          content: {
            'application/json': { schema: appointment },
          },
        },
        409: {
          description: 'appointment with this id doesnt exist',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/appointments/update': {
    post: {
      summary: 'Update appointment time slots',
      tags: ['Appointment'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: updateappointment },
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'Appointment updated successfully',
          content: {
            'application/json': { schema: appointment },
          },
        },
        500: {
          description: 'update Appointment  failed',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/appointments/delete': {
    post: {
      summary: 'Delete (cancel) an appointment',
      tags: ['Appointment'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: appointmentid },
        },
      },
      responses: {
        201: {
          description: 'Appointment deleted successfully',
          content: {
            'application/json': { schema: z.boolean() },
          },
          409: {
            description: 'Booking not found',
            content: {
              'application/json': { schema: apiErrorSchema },
            },
          },
        },
      },
    },
  },

  '/appointments/find/doctors/{doctorId}': {
    get: {
      summary: 'Get appointments for a specific doctor',
      tags: ['Appointment'],
      security: [{ BearerAuth: [] }],
      requestParams: {
        path: getappointmentdoctor,
        query: pagination,
      },
      responses: {
        200: {
          description: 'Paginated list of appointments',
          content: {
            'application/json': {
              schema: getappointments,
            },
          },
        },
        409: {
          description: 'appointments with this doctorid doesnt exist',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/appointments/find/patients/{patientId}': {
    get: {
      summary: 'Get appointments for a specific patient',
      tags: ['Appointment'],
      security: [{ BearerAuth: [] }],
      requestParams: {
        path: z.object({ patientId: z.string().uuid() }),
        query: z.object({
          skip: z.string().optional(),
          limit: z.string().optional(),
        }),
      },
      responses: {
        200: {
          description: 'Paginated list of appointments',
          content: {
            'application/json': {
              schema: getappointments,
            },
          },
        },
        409: {
          description: 'appointments with this patientid doesnt exist',

          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/availability/create': {
    post: {
      summary: 'Create doctor availability slots',
      tags: ['Doctor Availability'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: createdoctoravailabilty },
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'Availability created',
          content: {
            'application/json': { schema: doctoravailabilty },
          },
        },
        500: {
          description: 'doctor availabilty creation  failed',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/availability/find': {
    post: {
      summary: 'Find doctor availability by date',
      tags: ['Doctor Availability'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: getAvailabilitydoctorbydate },
        },
      },
      responses: {
        201: {
          description: 'Availability details',
          content: {
            'application/json': { schema: doctoravailabilty },
          },
        },
        200: {
          description: 'No available slots found',
          content: {
            'application/json': {
              schema: z.object({ message: z.string() }),
            },
          },
        },
      },
    },
  },

  '/availability/update': {
    post: {
      summary: 'Update doctor availability slots',
      tags: ['Doctor Availability'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: updateAvailabilitydoctorbydate },
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'Availability updated',
          content: {
            'application/json': { schema: doctoravailabilty },
          },
        },
        500: {
          description: 'doctor availabilty update  failed',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/availability/delete': {
    post: {
      summary: 'Delete doctor availability for a specific date',
      tags: ['Doctor Availability'],
      security: [{ BearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': { schema: deleteAvailabilitydoctorbydate },
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'Availability deleted successfully',
          content: {
            'application/json': { schema: z.boolean() },
          },
        },
        404: {
          description: 'No availability found for the given date',
        },
      },
    },
  },
};
