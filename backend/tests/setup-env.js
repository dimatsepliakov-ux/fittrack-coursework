process.env.JWT_SECRET = 'test-secret-must-be-at-least-32-characters';
delete process.env.SMTP_HOST;
delete process.env.SMTP_USER;
delete process.env.SMTP_PASS;
delete process.env.SMTP_FROM;
