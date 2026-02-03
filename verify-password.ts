
import { PrismaClient } from '@prisma/client'
import { compare } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const email = 'boss@company.com'
    const password = 'password123'

    const user = await prisma.user.findUnique({
        where: { email }
    })

    if (!user) {
        console.log('User not found')
        return
    }

    const isValid = await compare(password, user.password)
    console.log(`Checking password for ${email}`)
    console.log(`Hash in DB: ${user.password.substring(0, 15)}...`)
    console.log(`Password matches: ${isValid}`)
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
