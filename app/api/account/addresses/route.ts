import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { fullName, street, city, state, zip, country, phone, label } = body as {
      fullName?: string;
      street?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
      phone?: string;
      label?: string;
    };

    if (!fullName?.trim() || !street?.trim() || !city?.trim() || !zip?.trim()) {
      return NextResponse.json({ error: "Please fill in the required address fields." }, { status: 400 });
    }

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: label?.trim() || "Home",
        fullName: fullName.trim(),
        street: street.trim(),
        city: city.trim(),
        state: state?.trim() || "",
        zip: zip.trim(),
        country: country?.trim() || "United States",
        phone: phone?.trim() || null,
      },
    });

    return NextResponse.json(address, { status: 201 });
  } catch (error) {
    console.error("[addresses] create error", error);
    return NextResponse.json({ error: "Could not save your address." }, { status: 500 });
  }
}
