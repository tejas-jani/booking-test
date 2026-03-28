import Joi from "joi";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../models/prisma.js";
import { JWT_EXPIRES_IN, JWT_SECRET } from "../../env.js";

function joiMessage(error) {
  return error.details[0]?.message?.replace(/"/g, "") || "Validation failed";
}

export async function register(req, res) {
  const schema = Joi.object({
    name: Joi.string().trim().min(1).max(200).required(),
    email: Joi.string().trim().email().required(),
    password: Joi.string().min(6).max(200).required(),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) {
    return res.status(400).json({ message: joiMessage(error) });
  }

  const existing = await prisma.user.findUnique({
    where: { email: value.email.toLowerCase() },
  });
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(value.password, 10);
  const user = await prisma.user.create({
    data: {
      name: value.name,
      email: value.email.toLowerCase(),
      passwordHash,
    },
  });

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  return res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

export async function login(req, res) {
  const schema = Joi.object({
    email: Joi.string().trim().email().required(),
    password: Joi.string().required(),
  });

  const { error, value } = schema.validate(req.body, { abortEarly: true });
  if (error) {
    return res.status(400).json({ message: joiMessage(error) });
  }

  const user = await prisma.user.findUnique({
    where: { email: value.email.toLowerCase() },
  });
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const ok = await bcrypt.compare(value.password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.json({ user });
}
