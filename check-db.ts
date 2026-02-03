import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const users = await prisma.user.findMany()
    console.log('--- USERS IN DB ---')
    if (users.length === 0) {
        console.log('No users found in database.')
    } else {
        users.forEach(u => {
            console.log(`Email: ${u.email}, Role: ${u.role}, PasswordHash: ${u.password.substring(0, 10)}...`)
        })
    }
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
