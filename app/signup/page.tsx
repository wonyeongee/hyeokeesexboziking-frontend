'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    company: '',
    brn: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [animationComplete, setAnimationComplete] = useState(false)
  const buttonWrapperRef = useRef<HTMLDivElement>(null)

  // ✅ 성공/에러 메시지 상태 추가
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // ✅ 이메일 형식 검증
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // ✅ 비밀번호 강도 검증 (최소 8자 이상)
  const validatePassword = (password: string) => {
    return password.length >= 8
  }

  // ✅ 사업자등록번호 형식 검증 (10자리 숫자)
  const validateBRN = (brn: string) => {
    const brnRegex = /^\d{10}$/
    return brnRegex.test(brn.replace(/-/g, ''))
  }

  // ✅ 회원가입 처리
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSuccessMsg('')
    setErrorMsg('')

    // ✅ 클라이언트 사이드 유효성 검사
    if (!formData.email || !formData.password || !formData.company || !formData.brn) {
      setErrorMsg('모든 필드를 입력해주세요.')
      setIsSubmitting(false)
      return
    }

    if (!validateEmail(formData.email)) {
      setErrorMsg('올바른 이메일 형식을 입력해주세요.')
      setIsSubmitting(false)
      return
    }

    if (!validatePassword(formData.password)) {
      setErrorMsg('비밀번호는 최소 8자 이상이어야 합니다.')
      setIsSubmitting(false)
      return
    }

    if (!validateBRN(formData.brn)) {
      setErrorMsg('사업자등록번호는 10자리 숫자여야 합니다.')
      setIsSubmitting(false)
      return
    }

    if (formData.company.trim().length < 2) {
      setErrorMsg('회사명은 최소 2자 이상이어야 합니다.')
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        console.log('[v0] Registration successful:', data)
        setSuccessMsg('회원가입이 완료되었습니다. 로그인 페이지로 이동합니다.')
        // ✅ 잠깐 문구 보여주고 로그인 페이지로 이동
        setTimeout(() => {
          router.push('/login')
        }, 1000)
      } else {
        console.error('[v0] Registration failed:', data.error || data.message)
        setErrorMsg(data.error || data.message || '회원가입에 실패했습니다.')
      }
    } catch (error) {
      console.error('[v0] Registration error:', error)
      setErrorMsg('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  useEffect(() => {
    // slide-up-in-delay-4 애니메이션이 0.4s delay + 0.6s duration = 1.0s 후 완료
    const timer = setTimeout(() => {
      setAnimationComplete(true)
      if (buttonWrapperRef.current) {
        // 애니메이션 완료 후 transform을 초기화하고 transition 활성화
        // 애니메이션 클래스를 제거하여 transform 충돌 방지
        buttonWrapperRef.current.classList.remove('slide-up-in-delay-4')
        buttonWrapperRef.current.style.transform = 'translateY(0) scale(1)'
        buttonWrapperRef.current.style.transition = 'transform 0.3s ease-out'
        buttonWrapperRef.current.style.animation = 'none'
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-black text-white-silver relative overflow-hidden">
      <div 
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.8) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.8) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      <button
        onClick={() => router.push('/?skip=true')}
        className="fixed top-[111px] right-[80px] z-50 group flex items-center gap-6 transition-transform hover:scale-150 duration-300 slide-up-in"
        aria-label="Go to home"
        onMouseEnter={(e) => {
          const span = e.currentTarget.querySelector('span')
          if (span) {
            span.style.filter = "drop-shadow(0 0 40px rgba(0, 140, 255, 0.9)) drop-shadow(0 0 60px rgba(0, 102, 255, 0.7))"
            span.style.transform = "scale(1.15)"
          }
          const svg = e.currentTarget.querySelector('svg')
          if (svg) {
            svg.style.filter = "drop-shadow(0 0 10px rgba(0, 140, 255, 0.8))"
          }
        }}
        onMouseLeave={(e) => {
          const span = e.currentTarget.querySelector('span')
          if (span) {
            span.style.filter = "drop-shadow(0 0 20px rgba(0, 71, 171, 0.5))"
            span.style.transform = "scale(1)"
          }
          const svg = e.currentTarget.querySelector('svg')
          if (svg) {
            svg.style.filter = "none"
          }
        }}
      >
        <span 
          className="text-7xl tracking-wider pr-2 transition-transform duration-300"
          style={{
            fontFamily: "'Arial Black', sans-serif",
            background: "linear-gradient(135deg, #0066FF 0%, #0047AB 50%, #003380 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "drop-shadow(0 0 20px rgba(0, 71, 171, 0.5))"
          }}
        >
          ore Q
        </span>
        <svg 
          width="48" 
          height="48" 
          viewBox="0 0 24 24" 
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="group-hover:scale-110 transition-transform"
        >
          <defs>
            <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0066FF" />
              <stop offset="50%" stopColor="#0080FF" />
              <stop offset="100%" stopColor="#00A3FF" />
            </linearGradient>
          </defs>
          <path 
            d="M9 14 L4 9 L9 4" 
            stroke="url(#arrowGradient)" 
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path 
            d="M20 20v-7a4 4 0 0 0-4-4H4" 
            stroke="url(#arrowGradient)" 
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </button>

      <div className="relative min-h-screen flex items-start pt-24">
        <div className="w-full px-0">
          <div className="relative slide-up-in-delay-1">
            {/* F shape - Top horizontal bar */}
            <div
              className="absolute left-[310px] top-0 w-[55%] h-[20px] bg-black rounded-sm"
              style={{
                borderTop: '2px solid #C0C0C0',
                borderLeft: '2px solid #C0C0C0',
                boxShadow:
                  '0 10px 25px rgba(0, 140, 255, 0.85), 0 18px 45px rgba(0, 140, 255, 0.7)',
              }}
            />

            {/* F shape - Middle horizontal bar */}
            <div
              className="absolute left-[275px] top-[170px] w-[45%] h-[20px] bg-black rounded-sm"
              style={{
                borderTop: '2px solid #C0C0C0',
                borderLeft: '2px solid #C0C0C0',
                boxShadow:
                  '0 10px 25px rgba(0, 140, 255, 0.85), 0 18px 45px rgba(0, 140, 255, 0.7)',
              }}
            />

            {/* F shape - Vertical bar */}
            <div
              className="absolute left-[310px] top-0 w-[20px] h-[700px] bg-black rounded-sm rotate-[15deg] origin-top-left"
              style={{
                borderLeft: '2px solid #C0C0C0',
                boxShadow:
                  '12px 0 25px rgba(0, 140, 255, 0.85), 22px 0 45px rgba(0, 140, 255, 0.7)',
              }}
            />

            <form id="register-form" onSubmit={handleSubmit} className="relative z-10">
              <div className="absolute left-[480px] top-[50px] w-[500px] slide-up-in-delay-2">
                <label htmlFor="company" className="block text-lg mb-2 text-white font-normal">
                  Company :
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  required
                  className="w-full h-[50px] bg-zinc-800 border-2 border-zinc-600 rounded-lg px-4 text-white text-lg placeholder:text-zinc-400 focus:outline-none focus:border-sky-400 focus:bg-zinc-700 transition-all selection:bg-sky-500 selection:text-white"
                  placeholder="회사명을 입력하세요"
                />
              </div>

              <div className="absolute left-[480px] top-[235px] w-[500px] space-y-8 slide-up-in-delay-3">
                <div>
                  <label htmlFor="email" className="block text-lg mb-2 text-white font-normal">
                    email :
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full h-[50px] bg-zinc-800 border-2 border-zinc-600 rounded-lg px-4 text-white text-lg placeholder:text-zinc-400 focus:outline-none focus:border-sky-400 focus:bg-zinc-700 transition-all selection:bg-sky-500 selection:text-white"
                    placeholder="이메일을 입력하세요"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-lg mb-2 text-white font-normal">
                    PW :
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full h-[50px] bg-zinc-800 border-2 border-zinc-600 rounded-lg px-4 text-white text-lg placeholder:text-zinc-400 focus:outline-none focus:border-sky-400 focus:bg-zinc-700 transition-all selection:bg-sky-500 selection:text-white"
                    placeholder="비밀번호를 입력하세요"
                  />
                </div>

                <div>
                  <label htmlFor="brn" className="block text-lg mb-2 text-white font-normal">
                    BRN :
                  </label>
                  <input
                    type="text"
                    id="brn"
                    name="brn"
                    value={formData.brn}
                    onChange={handleChange}
                    required
                    className="w-full h-[50px] bg-zinc-800 border-2 border-zinc-600 rounded-lg px-4 text-white text-lg placeholder:text-zinc-400 focus:outline-none focus:border-sky-400 focus:bg-zinc-700 transition-all selection:bg-sky-500 selection:text-white"
                    placeholder="사업자등록번호를 입력하세요"
                  />
                </div>

                {/* ✅ 성공/에러 메시지 표시 */}
                {successMsg && (
                  <p className="text-emerald-400 text-sm mt-2">
                    {successMsg}
                  </p>
                )}
                {errorMsg && (
                  <p className="text-red-400 text-sm mt-1">
                    {errorMsg}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        <div 
          ref={buttonWrapperRef}
          className="fixed bottom-32 right-32 slide-up-in-delay-4"
          onMouseEnter={(e) => {
            if (animationComplete) {
              e.currentTarget.style.transform = "translateY(0) scale(1.2)"
            }
          }}
          onMouseLeave={(e) => {
            if (animationComplete) {
              e.currentTarget.style.transform = "translateY(0) scale(1)"
            }
          }}
        >
          <button
            type="submit"              // ✅ 폼 submit 트리거
            form="register-form"      // ❌ 대신, 아래처럼 id 연결하거나, 간단히 form에 id 빼고도 동작함
            onClick={(e) => {
              // type="submit" 이라 onClick 없이도 form onSubmit이 실행되지만,
              // hover 효과용 로직은 그대로 둬도 됨 (원래 코드 유지)
            }}
            disabled={isSubmitting}
            className="px-16 py-6 border-2 border-white/80 text-white rounded-full text-2xl font-normal hover:border-sky-400 hover:text-sky-400 disabled:opacity-50 disabled:cursor-not-allowed w-full h-full transition-all duration-300"
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled) {
                e.currentTarget.style.boxShadow = "0 0 30px rgba(14, 165, 233, 0.8), 0 0 60px rgba(14, 165, 233, 0.6), 0 0 90px rgba(14, 165, 233, 0.4)"
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "none"
            }}
          >
            {isSubmitting ? '처리중...' : '회원가입'}
          </button>
        </div>
      </div>
    </div>
  )
}