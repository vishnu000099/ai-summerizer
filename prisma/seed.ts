import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const bossPassword = await hash('12345678', 12)
    const empPassword = await hash('123456', 12)

    const admin = await prisma.user.upsert({
        where: { email: 'boss@company.com' },
        update: {
            password: bossPassword, // Update password if exists
        },
        create: {
            email: 'boss@company.com',
            name: 'The Boss',
            password: bossPassword,
            role: 'ADMIN',
        },
    })

    const emp = await prisma.user.upsert({
        where: { email: 'employee@employee.com' },
        update: {
            password: empPassword // Update password if exists
        },
        create: {
            email: 'employee@employee.com',
            name: 'Dedicated Employee',
            password: empPassword,
            role: 'EMPLOYEE',
        },
    })

    // Create Project
    const project = await prisma.project.create({
        data: {
            name: 'AI Summarizer V1',
            description: 'Internal tool development',
        }
    })

    console.log({ admin, emp, project })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
