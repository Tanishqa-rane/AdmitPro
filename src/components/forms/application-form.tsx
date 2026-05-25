"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { submitAdmissionForm } from "@/actions/admission-actions";
import { Check } from "lucide-react";
import toast from "react-hot-toast";

interface ApplicationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  editData?: Partial<{
    fullName: string;
    dateOfBirth: string | Date;
    gender: string;
    email: string;
    phoneNumber: string;
    address: string;
    schoolCollegeName: string;
    percentageCGPA: string;
    courseApplyingFor: string;
    passingYear: number;
    parentName: string;
    parentRelation: string;
    parentPhone: string;
    parentEmail: string | null;
    status: string;
  }>;
}

const courses = [
  { value: "computer-science", label: "Computer Science" },
  { value: "business-admin", label: "Business Administration" },
  { value: "engineering", label: "Engineering" },
  { value: "medicine", label: "Medicine" },
  { value: "arts", label: "Arts & Humanities" },
  { value: "law", label: "Law" },
];

const genders = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export default function ApplicationFormModal({ isOpen, onClose, email, editData }: ApplicationFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [agreed, setAgreed] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!agreed) {
      toast.error("Please accept the declaration");
      return;
    }
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("email", email);
    formData.set("declaration", agreed.toString());

    const result = await submitAdmissionForm(formData);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Application submitted successfully!");
      onClose();
    }
    setLoading(false);
  }

  const totalSteps = 3;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Admission Application Form" className="max-w-3xl">
      <div className="mb-5 sm:mb-6">
        <div className="flex items-center justify-between mb-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full text-xs sm:text-sm font-medium transition-colors ${
                s <= step ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500 dark:bg-gray-700"
              }`}>
                {s < step ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : s}
              </div>
              {s < 3 && <div className={`h-1 w-10 sm:w-16 md:w-24 mx-1 sm:mx-2 rounded transition-colors ${s < step ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"}`} />}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] sm:text-xs text-gray-500 px-0.5">
          <span>Personal</span>
          <span>Academics</span>
          <span>Guardian</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
        <div className={step === 1 ? "space-y-4" : "hidden"} aria-hidden={step !== 1}>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
            <Input id="fullName" name="fullName" label="Full Name" placeholder="John Doe" defaultValue={editData?.fullName ?? ""} required />
            <Input id="dateOfBirth" name="dateOfBirth" label="Date of Birth" type="date" defaultValue={editData?.dateOfBirth ? String(editData.dateOfBirth).split("T")[0] : ""} required />
            <Select id="gender" name="gender" label="Gender" options={genders} placeholder="Select gender" defaultValue={editData?.gender ?? ""} required />
            <Input id="phoneNumber" name="phoneNumber" label="Phone Number" type="tel" placeholder="+1 234 567 890" defaultValue={editData?.phoneNumber ?? ""} required />
          </div>
          <Input id="address" name="address" label="Address" placeholder="123 Main St, City" defaultValue={editData?.address ?? ""} required />
        </div>

        <div className={step === 2 ? "space-y-4" : "hidden"} aria-hidden={step !== 2}>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Academic Details</h3>
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
            <Input id="schoolCollegeName" name="schoolCollegeName" label="School/College" placeholder="Enter institution name" defaultValue={editData?.schoolCollegeName ?? ""} required />
            <Input id="percentageCGPA" name="percentageCGPA" label="Percentage / CGPA" placeholder="85% or 8.5 CGPA" defaultValue={editData?.percentageCGPA ?? ""} required />
            <Select id="courseApplyingFor" name="courseApplyingFor" label="Course Applying For" options={courses} placeholder="Select course" defaultValue={editData?.courseApplyingFor ?? ""} required />
            <Input id="passingYear" name="passingYear" label="Year of Passing" type="number" placeholder="2024" min="2000" max="2030" defaultValue={editData?.passingYear ? String(editData.passingYear) : ""} required />
          </div>
        </div>

        <div className={step === 3 ? "space-y-4" : "hidden"} aria-hidden={step !== 3}>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Parent / Guardian Details</h3>
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
            <Input id="parentName" name="parentName" label="Parent/Guardian Name" placeholder="Parent's full name" defaultValue={editData?.parentName ?? ""} required />
            <Input id="parentRelation" name="parentRelation" label="Relation" placeholder="Father/Mother/Guardian" defaultValue={editData?.parentRelation ?? ""} required />
            <Input id="parentPhone" name="parentPhone" label="Parent Phone" type="tel" placeholder="+1 234 567 890" defaultValue={editData?.parentPhone ?? ""} required />
            <Input id="parentEmail" name="parentEmail" label="Parent Email (optional)" type="email" placeholder="parent@example.com" defaultValue={editData?.parentEmail ?? ""} />
          </div>

          <div className="mt-4 sm:mt-6 rounded-lg border p-3 sm:p-4 dark:border-gray-700">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                I declare that all information provided is true and correct to the best of my knowledge.
                I understand that any false information may lead to rejection of my application.
              </span>
            </label>
          </div>
        </div>

        <div className="flex justify-between pt-4 border-t dark:border-gray-700 gap-3">
          {step > 1 ? (
            <Button type="button" variant="outline" onClick={() => setStep(step - 1)} className="min-h-[44px] flex-1 sm:flex-none">
              Previous
            </Button>
          ) : (
            <div />
          )}
          {step < totalSteps ? (
            <Button type="button" onClick={() => setStep(step + 1)} className="min-h-[44px] flex-1 sm:flex-none">
              Next Step
            </Button>
          ) : (
            <Button type="submit" loading={loading} className="min-h-[44px] flex-1 sm:flex-none">
              Submit Application
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}
