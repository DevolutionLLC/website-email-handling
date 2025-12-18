const serverless = require("serverless-http");
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  SMTP_SEND_TO
} = JSON.parse(process.env.SECRETS || "{}");

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: true, // Use `true` for port 465, `false` for all other ports
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

app.post("/hello", async (req, res, next) => {
  try {
    const { email, name, message } = req.body;

    const response = await transporter.sendMail({
      from: SMTP_USER, // sender address
      to: SMTP_SEND_TO, // list of receivers
      subject: "New contact form submission (devolution.llc)", // Subject line
      replyTo: email,
      text: `
        You have a new contact form submission:
        Name: ${name}
        Email: ${email}
        Message:
        ${message}
      `, // plain text body
    });

    console.log("Message response", response);

    return res.status(200).json({
      message: "Message submitted successfully",
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return res.status(500).json({
      error: "Failed to send message",
    });
  }
});

app.use((req, res, next) => {
  return res.status(404).json({
    error: "Not Found",
  });
});

exports.handler = serverless(app);
