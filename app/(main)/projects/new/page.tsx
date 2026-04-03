import { NewProjectForm } from "@/components/projects/new-project-form";

export default function NewProjectPage() {
  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">새 축제 프로젝트</h1>
        <p className="text-muted-foreground text-sm mt-1">
          기본 정보를 입력하고 프로젝트를 시작합니다.
        </p>
      </div>
      <NewProjectForm />
    </div>
  );
}
