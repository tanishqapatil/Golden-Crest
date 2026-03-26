import { AdminSectionShell } from "@/components/admin/admin-section-shell";
import { CharityCreateForm } from "@/components/admin/charity-create-form";
import { CharityEditCard } from "@/components/admin/charity-edit-card";

export function CharitiesAdminSection({ charities }) {
  return (
    <AdminSectionShell
      id="charities"
      eyebrow="Charities"
      title="Manage the charity directory"
      description="Create new charity records, edit existing content, and control which entries are featured."
    >
      <div className="grid gap-6 xl:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.2fr)]">
        <CharityCreateForm />

        {charities.length ? (
          <div className="grid gap-6">
            {charities.map((charity) => (
              <CharityEditCard key={charity.id} charity={charity} />
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.03] px-5 py-8 text-sm leading-6 text-slate-400">
            No charities have been added yet.
          </div>
        )}
      </div>
    </AdminSectionShell>
  );
}
