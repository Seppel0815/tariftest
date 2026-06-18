const { z } = require('zod');

const logSalarySchema = z.object({
    salary: z.number({ required_error: 'Gehalt erforderlich' }).positive('Gehalt muss positiv sein'),
    shift: z.enum(['none', 'teilkonti', 'vollkonti'], { required_error: 'Schichttyp erforderlich' }),
    timestamp: z.string({ required_error: 'Timestamp erforderlich' }).datetime({ message: 'Ungültiges Datumsformat' })
});

const loginSchema = z.object({
    password: z.string({ required_error: 'Passwort erforderlich' }).min(1, 'Passwort darf nicht leer sein')
});

const configSchema = z.object({
    i1: z.number().min(0).max(100),
    i2: z.number().min(0).max(100),
    vac: z.number().min(0),
    xmas: z.number().min(0).max(200),
    fut: z.number().min(0).max(100),
    jobsec: z.number().min(0),
    unionBonusHours: z.number().min(0).max(100),
    teaTotal: z.number().min(0),
    careFlexMonth: z.number().min(0),
    shiftPart: z.number().min(0).max(100),
    shiftFull: z.number().min(0).max(100),
    night: z.number().min(0).max(200),
    sun: z.number().min(0).max(200),
    hol: z.number().min(0).max(500),
    hoursPerMonth: z.number().positive()
});

const defaultConfig = {
    i1: 2.10,
    i2: 2.40,
    vac: 1200,
    xmas: 95,
    fut: 23,
    jobsec: 300,
    unionBonusHours: 8,
    teaTotal: 613.55,
    careFlexMonth: 33.65,
    shiftPart: 6.0,
    shiftFull: 10.0,
    night: 15.0,
    sun: 60.0,
    hol: 150.0,
    hoursPerMonth: 163
};

function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                error: 'Validierungsfehler',
                details: result.error.issues.map(i => ({
                    field: i.path.join('.'),
                    message: i.message
                }))
            });
        }
        req.validatedBody = result.data;
        next();
    };
}

module.exports = { logSalarySchema, loginSchema, configSchema, defaultConfig, validate };
