import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, password, company, brn } = await req.json();

    // ✅ 서버 사이드 유효성 검사
    if (!email || !password || !company || !brn) {
      return NextResponse.json(
        { success: false, error: "모든 필드를 입력해주세요." },
        { status: 400 }
      );
    }

    // ✅ 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "올바른 이메일 형식을 입력해주세요." },
        { status: 400 }
      );
    }

    // ✅ 비밀번호 길이 검증
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, error: "비밀번호는 최소 8자 이상이어야 합니다." },
        { status: 400 }
      );
    }

    // ✅ 사업자등록번호 형식 검증
    const brnRegex = /^\d{10}$/
    const cleanBRN = brn.replace(/-/g, '')
    if (!brnRegex.test(cleanBRN)) {
      return NextResponse.json(
        { success: false, error: "사업자등록번호는 10자리 숫자여야 합니다." },
        { status: 400 }
      );
    }

    // ✅ 회사명 검증
    if (company.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "회사명은 최소 2자 이상이어야 합니다." },
        { status: 400 }
      );
    }

    // ✅ 중복 이메일 체크
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { success: false, error: "이미 존재하는 이메일입니다." },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: { 
        email, 
        password: hashed, 
        name: company // 회사명을 name 필드에 저장
      },
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Signup error:", e);
    return NextResponse.json(
      { success: false, error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}