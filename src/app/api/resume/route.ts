import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      personal,
      skills,
      education,
      experience,
      projects,
    } = body;

    const docRef = await addDoc(collection(db, "resumes"), {
      personal,
      skills,
      education,
      experience,
      projects,
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      id: docRef.id,
    });

  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}