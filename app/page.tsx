import Link from "next/link";
import {
  Zap, Newspaper, Mail, Hash, BookOpen, Youtube, Image, ShieldCheck,
  ArrowRight, CheckCircle, Sparkles, TrendingUp, Clock,
} from "lucide-react";

const FEATURES = [
  { icon: <Newspaper className="text-blue-500" size={22} />, title: "공식 보도자료", desc: "헤드라인부터 인용문, 보일러플레이트까지 언론 배포 즉시 가능한 완성본" },
  { icon: <Mail className="text-green-500" size={22} />, title: "뉴스레터", desc: "오픈율·클릭율을 고려한 이메일 마케팅 콘텐츠 자동 생성" },
  { icon: <Hash className="text-pink-500" size={22} />, title: "SNS 최적화", desc: "인스타그램·페이스북·스레드·카카오 각각 최적화된 포스팅" },
  { icon: <BookOpen className="text-amber-500" size={22} />, title: "브런치 에세이", desc: "에디토리얼 스타일의 감성적인 브런치 콘텐츠 작성" },
  { icon: <Youtube className="text-red-500" size={22} />, title: "유튜브 메타데이터", desc: "SEO 최적화된 제목·설명·태그·챕터 자동 생성" },
  { icon: <Image className="text-indigo-500" size={22} />, title: "이미지 활용 가이드", desc: "비주얼 커뮤니케이션 전략과 SNS별 이미지 스펙 제안" },
  { icon: <ShieldCheck className="text-teal-500" size={22} />, title: "QC 검증 보고서", desc: "사실 확인, 리스크 분석, 법적 검토까지 자동화된 품질 관리" },
  { icon: <Sparkles className="text-purple-500" size={22} />, title: "전체 패키지", desc: "모든 콘텐츠를 한 번에 일괄 생성하는 원클릭 배포 패키지" },
];

const STEPS = [
  { num: "0", title: "전략 수립", desc: "뉴스 가치, 독자 질문, 채널 전략, 콘텐츠 훅 설정" },
  { num: "1", title: "기본 정보 입력", desc: "브랜드명, 주제, 목적, 핵심 사실, 독자 편익 입력" },
  { num: "2", title: "참고 자료 추가", desc: "URL 근거, 시장 맥락, 유튜브 콘텐츠 연결" },
  { num: "3", title: "콘텐츠 생성", desc: "형식과 어조 선택 후 AI가 전체 패키지를 생성" },
];

const BENEFITS = [
  { icon: <Clock size={16} />, text: "기존 대비 90% 시간 단축" },
  { icon: <TrendingUp size={16} />, text: "멀티채널 동시 배포 최적화" },
  { icon: <CheckCircle size={16} />, text: "사실 확인 및 리스크 자동 분석" },
  { icon: <Sparkles size={16} />, text: "전략부터 배포까지 원스톱" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent-600 rounded-lg flex items-center justify-center shadow-sm">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-gray-900">PR Flow AI</span>
          </div>
          <Link
            href="/generator"
            className="flex items-center gap-2 px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
          >
            시작하기
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      <main>
        <section className="py-20 px-6 text-center bg-gradient-to-b from-white to-cream-50">
          <div className="max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-50 border border-accent-200 rounded-full text-accent-700 text-xs font-semibold mb-6">
              <Sparkles size={12} />
              Claude AI 기반 PR 자동화
            </div>
            <h1 className="text-5xl font-black text-gray-900 mb-6 leading-tight tracking-tight">
              기본 자료 한 번으로
              <br />
              <span className="text-accent-600">모든 채널 콘텐츠</span>를 완성합니다
            </h1>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              보도자료, 뉴스레터, 브런치, SNS, 유튜브 설명, 이미지 가이드까지.
              PR 전문가 수준의 콘텐츠를 AI가 단 몇 분 만에 생성합니다.
            </p>
            <div className="flex flex-wrap gap-3 justify-center mb-8">
              {BENEFITS.map((b, i) => (
                <div key={i} className="flex items-center gap-1.5 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-full border border-gray-200 shadow-sm">
                  <span className="text-green-500">{b.icon}</span>
                  {b.text}
                </div>
              ))}
            </div>
            <Link
              href="/generator"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent-600 hover:bg-accent-700 text-white font-semibold text-lg rounded-xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              <Zap size={20} />
              무료로 시작하기
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        <section className="py-16 px-6 bg-white border-y border-gray-100">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">4단계로 완성되는 PR 자동화</h2>
            <div className="grid grid-cols-4 gap-6 relative">
              {STEPS.map((step, i) => (
                <div key={i} className="relative text-center">
                  <div className="w-12 h-12 bg-accent-600 text-white rounded-xl font-black text-xl flex items-center justify-center mx-auto mb-3 shadow-md">
                    {step.num}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2 text-sm">{step.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{step.desc}</p>
                  {i < STEPS.length - 1 && (
                    <div className="absolute top-6 left-[calc(50%+24px)] right-[calc(-50%+24px)] h-0.5 bg-accent-200" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-3">생성 가능한 콘텐츠</h2>
            <p className="text-gray-500 text-center mb-10 text-sm">전체 패키지 선택 시 아래 모든 형식이 한 번에 생성됩니다</p>
            <div className="grid grid-cols-4 gap-4">
              {FEATURES.map((feat, i) => (
                <div key={i} className="bg-white p-5 rounded-xl border border-gray-200 hover:border-accent-300 hover:shadow-md transition-all">
                  <div className="mb-3">{feat.icon}</div>
                  <h3 className="font-semibold text-gray-900 mb-1.5 text-sm">{feat.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-6 bg-gradient-to-br from-accent-600 to-accent-800 text-white">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-black mb-4">지금 바로 시작하세요</h2>
            <p className="text-accent-200 mb-8">API 키만 설정하면 즉시 사용 가능합니다. 별도 회원가입 없음.</p>
            <Link
              href="/generator"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-accent-700 font-bold text-lg rounded-xl hover:bg-cream-50 transition-colors shadow-lg"
            >
              <Sparkles size={20} />
              PR 콘텐츠 생성 시작
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="py-8 px-6 text-center text-sm text-gray-400 border-t border-gray-100 bg-white">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-5 h-5 bg-accent-600 rounded flex items-center justify-center">
            <Zap size={10} className="text-white" />
          </div>
          <span className="font-semibold text-gray-600">PR Flow AI</span>
        </div>
        <p>Powered by Claude AI · CREA-M Labs</p>
      </footer>
    </div>
  );
}
