import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import { compare } from "bcryptjs"

console.log('NEXTAUTH_SECRET available:', !!process.env.NEXTAUTH_SECRET)

export const authOptions: NextAuthOptions = {
    secret: process.env.NEXTAUTH_SECRET,
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                console.log('--- AUTH ATTEMPT ---')
                console.log('Received credentials:', credentials)

                if (!credentials?.email || !credentials?.password) {
                    console.log('Missing credentials in auth')
                    return null
                }

                try {
                    const user = await prisma.user.findUnique({
                        where: {
                            email: credentials.email
                        }
                    })

                    console.log('User found in DB:', user ? user.email : 'FALSE')

                    if (!user) {
                        console.log('No user returned from DB')
                        return null
                    }

                    const isPasswordValid = await compare(credentials.password, user.password)
                    console.log(`Password valid: ${isPasswordValid}`)

                    if (!isPasswordValid) {
                        return null
                    }

                    return {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        role: user.role,
                    }
                } catch (e) {
                    console.error('Auth error:', e)
                    return null
                }
            }
        })
    ],
    callbacks: {
        async session({ session, token }) {
            return {
                ...session,
                user: {
                    ...session.user,
                    id: token.id,
                    role: token.role,
                }
            }
        },
        async jwt({ token, user }) {
            if (user) {
                return {
                    ...token,
                    id: user.id,
                    role: (user as any).role,
                }
            }
            return token
        }
    }
}
