import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/backend/lib/prisma";
import { headers } from "next/headers";
import { isAdmin } from "@/backend/lib/role";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const headerList = await headers();
    if (!isAdmin(headerList)) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const statusParam = searchParams.get("status");

    let status: number | undefined = undefined;
    if (statusParam === "1") status = 1;
    if (statusParam === "0") status = 0;

    const categories = await prisma.category.findMany({
      where: {
        ...(search ? { name: { contains: search } } : {}),
        ...(status !== undefined ? { status } : {}),
      },
      orderBy: { id: "desc" },
    });

    return NextResponse.json({ categories }, { status: 200 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: (error as Error).message || "Failed to fetch categories." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const headerList = await headers();
    if (!isAdmin(headerList)) {
      return NextResponse.json({ error: "Access denied." }, { status: 403 });
    }

    const body = await req.json();
    let {
      name,
      slug,
      description,
      banner,
      thumbnail,
      status,
      metaTitle,
      metaDescription,
    } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    // Auto-generate slug if blank
    if (!slug || slug.trim() === "") {
      slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    }

    // Check if slug exists
    const existingCategory = await prisma.category.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: "A category with this slug already exists." },
        { status: 400 }
      );
    }

    const newCategory = await prisma.category.create({
      data: {
        name,
        slug,
        description: description || null,
        banner: banner || null,
        thumbnail: thumbnail || null,
        status: status !== undefined ? parseInt(status, 10) : 1,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
      },
    });

    return NextResponse.json(
      { message: "Category created successfully", category: newCategory },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: (error as Error).message || "Failed to create category." },
      { status: 500 }
    );
  }
}
