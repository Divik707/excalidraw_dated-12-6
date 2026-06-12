import  { Router } from "express";
import { prisma } from "@repo/db/client";
import { roomSchema, signinSchema, signupSchema } from "./validation";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authenticate } from "./middleware";

const router = Router();

router.get('/test', async(req, res) => {
    res.json({ message: "working !!!"})
})

router.post('/signup', async(req, res) =>  {
    try {
        const signup = signupSchema.safeParse(req.body);
        if(signup.success) {
            const user_present = await prisma.user.findFirst({ where: { username: signup.data.username }});
            if(!user_present) {
                const hased_password = await bcrypt.hash(signup.data.password, 10);
                if(signup.data.photo){
                    await prisma.user.create({ data: {username: signup.data.username, password: hased_password, photo: signup.data.photo}})
                }    
                else  {
                    await prisma.user.create({ data: {username: signup.data.username, password: hased_password}})
                }
                return res.status(200).json({ message: "user signed up"})
            }
            return res.status(409).json({ message: "user already exist" })
        }
        else {
            return res.status(422).json({ message: "validation error" , error: signup.error.message })
        }
    } catch (error) {
        return res.status(500).json({ message: "error encountered", error: error})
    }
})

router.post('/signin', async(req, res) => {
    try {
        const signin = signinSchema.safeParse(req.body);
        if(signin.success) {
            const { username, password } = signin.data;

            const user_username = await prisma.user.findFirst({ where: { username }});
            if(!user_username) {
                return res.status(404).json({ message: "username not found"})
            } else {
                const user_pass = await bcrypt.compare(password, user_username.password);
                if(!user_pass) {
                    return res.status(401).json({ message: "wrong password" })
                } else {
                    const token = jwt.sign({ id: user_username.id }, process.env.jwt_secret ?? "secret", { expiresIn: '3d'})
                    return res.status(200).json({ message: "token created", token})
                }
            }
        } else {
            return res.status(422).json({ message: "validation error" , error: signin.error.message })
        }
    } catch (error) {
        return res.status(500).json({ message: "error encountered", error: error})
    }
})

router.post('/create-room', authenticate, async(req, res) => {
    try {
        const room_input = roomSchema.safeParse(req.body);
        if(room_input.success) {
            if(!req.userId) {
                return res.status(401).json({ message: "unauthorized" })
            }
            else {
                const room = await prisma.room.create({ data: { slug: room_input.data.slug, adminId: req.userId, type: room_input.data.type}});
                return res.status(200).json({ message: "room created", room_id: room.id});
            }
        }
        else {
            return res.status(422).json({ message: "validation error" , error: room_input.error.message })
        }
    } catch (error) {
        return res.status(500).json({ message: "error encountered", error: error})
    }
})

router.get('/room/:roomId', async(req, res) => {
    try {
        const roomId = Number(req.params.roomId);
        const messages = await prisma.chat.findMany({ where : { roomId }, orderBy: { id: "desc"}, take: 1000});
        if(!messages) {
            return res.status(404).json({ messages: "not found"})
        }
        return res.status(200).json({ messages})
    } catch (error) {
         return res.status(500).json({ message: "error encountered", error: error})
    }
})

export default router;