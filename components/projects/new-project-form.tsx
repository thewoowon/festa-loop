"use client";

import { createProject } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORY_LABEL } from "@/lib/utils/format";
import { useActionState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

const REGIONS = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시",
  "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원도",
  "충청북도", "충청남도", "전라북도", "전라남도", "경상북도", "경상남도",
  "제주특별자치도",
];

export function NewProjectForm() {
  const [, action, pending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      await createProject(formData);
    },
    null
  );

  return (
    <form action={action} className="space-y-5">
      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">프로젝트명 *</Label>
            <Input id="name" name="name" placeholder="예: 2027 김천 황금 김밥 축제" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="municipality">시군구 *</Label>
              <Input id="municipality" name="municipality" placeholder="예: 김천시" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="region">광역자치단체 *</Label>
              <select
                id="region"
                name="region"
                required
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">선택하세요</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category">축제 카테고리 *</Label>
            <select
              id="category"
              name="category"
              required
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">선택하세요</option>
              {Object.entries(CATEGORY_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">시작일 *</Label>
              <Input id="startDate" name="startDate" type="date" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">종료일 *</Label>
              <Input id="endDate" name="endDate" type="date" required />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="venueSummary">행사 장소 개요</Label>
            <Input id="venueSummary" name="venueSummary" placeholder="예: 김천종합스포츠공원 일원" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="targetAudience">대상 관객</Label>
            <Input id="targetAudience" name="targetAudience" placeholder="예: 가족 단위, 지역 주민" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="conceptSummary">축제 개념 요약</Label>
            <Textarea
              id="conceptSummary"
              name="conceptSummary"
              placeholder="축제의 주요 콘셉트와 특징을 간략히 설명하세요."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3 justify-end">
        <Link href="/projects">
          <Button type="button" variant="outline">
            취소
          </Button>
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "생성 중..." : "프로젝트 생성"}
        </Button>
      </div>
    </form>
  );
}
