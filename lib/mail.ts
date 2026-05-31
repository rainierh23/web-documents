import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.MAILHOG_HOST || 'localhost',
  port: parseInt(process.env.MAILHOG_PORT || '1025', 10),
  secure: false,
})

export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<void> {
  await transporter.sendMail({
    from: 'noreply@ia-documents.local',
    to,
    subject,
    html,
  })
}
