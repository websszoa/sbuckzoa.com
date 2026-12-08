// ==========================================================
// 구조화 데이터 (검색엔진에 "이 페이지는 어떤 내용인지" 알려줘요)
// - < 문자는 바꿔서 넣어요. (글 안의 </script>가 태그를 닫지 않게)
// ==========================================================

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
