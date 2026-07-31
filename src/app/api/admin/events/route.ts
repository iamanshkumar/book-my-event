import { prisma } from "@/backend/lib/prisma";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { isAdmin } from "@/backend/lib/role";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const headersList = await headers();
        if (!isAdmin(headersList)) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const events = await prisma.event.findMany({
            include: {
                ticketTiers: {
                    select: {
                        id: true,
                        tierName: true,
                        availableSeats: true,
                        pricePerSeatExcludingTax: true,
                        taxPercentage: true
                    }
                },
                organizer: {
                    select: {
                        name: true
                    }
                }
            },
            orderBy: {
                dateTime: 'desc'
            }
        });

        return NextResponse.json({ events }, { status: 200 });
    } catch (err: any) {
        return NextResponse.json(
            { error: err.message || 'Failed to retrieve events.' },
            { status: 500 }
        );
    }
}
