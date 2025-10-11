import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  User,
  FileText,
  Calendar,
  Mail,
  GraduationCap,
  BookOpen,
  Trophy,
  Send,
} from "lucide-react";
import institutionService from "../services/institution.service";
import { toast } from "react-hot-toast";

interface CredentialFormData {
  holderAddress: string;
  credentialType: string;
  title: string;
  description: string;
  studentName: string;
  studentEmail: string;
  courseName: string;
  courseCode: string;
  completionDate: string;
  grade: string;
  credits: string;
  skillsLearned: string[];
  additionalNotes: string;
}

const CREDENTIAL_TYPES = [
  { value: "degree", label: "Degree Certificate", icon: GraduationCap },
  { value: "diploma", label: "Diploma", icon: Award },
  { value: "certificate", label: "Course Certificate", icon: BookOpen },
  { value: "skill", label: "Skill Certification", icon: Trophy },
  { value: "other", label: "Other", icon: Award },
];

const IssueCredentialPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CredentialFormData>({
    holderAddress: "",
    credentialType: "",
    title: "",
    description: "",
    studentName: "",
    studentEmail: "",
    courseName: "",
    courseCode: "",
    completionDate: "",
    grade: "",
    credits: "",
    skillsLearned: [],
    additionalNotes: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<CredentialFormData>>({});
  const [skillInput, setSkillInput] = useState("");

  const validateForm = (): boolean => {
    const newErrors: Partial<CredentialFormData> = {};

    if (!formData.holderAddress.trim()) {
      newErrors.holderAddress = "Wallet address is required";
    } else if (!/^0x[a-fA-F0-9]{40}$/.test(formData.holderAddress)) {
      newErrors.holderAddress = "Invalid Ethereum wallet address";
    }

    if (!formData.credentialType) {
      newErrors.credentialType = "Credential type is required";
    }

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!formData.studentName.trim()) {
      newErrors.studentName = "Student name is required";
    }

    if (!formData.studentEmail.trim()) {
      newErrors.studentEmail = "Student email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.studentEmail)) {
      newErrors.studentEmail = "Invalid email address";
    }

    if (!formData.courseName.trim()) {
      newErrors.courseName = "Course name is required";
    }

    if (!formData.completionDate) {
      newErrors.completionDate = "Completion date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name as keyof CredentialFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleAddSkill = () => {
    if (
      skillInput.trim() &&
      !formData.skillsLearned.includes(skillInput.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        skillsLearned: [...prev.skillsLearned, skillInput.trim()],
      }));
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skillsLearned: prev.skillsLearned.filter(
        (skill) => skill !== skillToRemove
      ),
    }));
  };

  const handleSkillKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const credentialMetadata = {
        type: formData.credentialType,
        title: formData.title,
        description: formData.description,
        student: {
          name: formData.studentName,
          email: formData.studentEmail,
        },
        course: {
          name: formData.courseName,
          code: formData.courseCode,
          completionDate: formData.completionDate,
          grade: formData.grade,
          credits: formData.credits ? parseInt(formData.credits) : undefined,
        },
        skills: formData.skillsLearned,
        additionalNotes: formData.additionalNotes,
        issuedAt: new Date().toISOString(),
      };

      await institutionService.issueCredential({
        holderAddress: formData.holderAddress,
        metadata: credentialMetadata,
      });

      toast.success("Credential issued successfully!");
      navigate("/institution/issued-credentials");
    } catch (error: any) {
      console.error("Issue credential error:", error);
      toast.error(error.message || "Failed to issue credential");
    } finally {
      setLoading(false);
    }
  };

  const selectedType = CREDENTIAL_TYPES.find(
    (type) => type.value === formData.credentialType
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg">
          {/* Header */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center">
              <Award className="h-6 w-6 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Issue New Credential
                </h1>
                <p className="text-gray-600">
                  Create a verified digital credential for a student
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Credential Type Selection */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-gray-900">
                Credential Type
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {CREDENTIAL_TYPES.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <label
                      key={type.value}
                      className={`relative flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                        formData.credentialType === type.value
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="credentialType"
                        value={type.value}
                        checked={formData.credentialType === type.value}
                        onChange={handleInputChange}
                        className="sr-only"
                      />
                      <IconComponent
                        className={`h-5 w-5 mr-3 ${
                          formData.credentialType === type.value
                            ? "text-blue-600"
                            : "text-gray-400"
                        }`}
                      />
                      <span
                        className={`text-sm font-medium ${
                          formData.credentialType === type.value
                            ? "text-blue-600"
                            : "text-gray-900"
                        }`}
                      >
                        {type.label}
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.credentialType && (
                <p className="text-sm text-red-600">{errors.credentialType}</p>
              )}
            </div>

            {/* Student Information */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-gray-900">
                Student Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="holderAddress"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Student Wallet Address *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      id="holderAddress"
                      name="holderAddress"
                      value={formData.holderAddress}
                      onChange={handleInputChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.holderAddress
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="0x..."
                    />
                  </div>
                  {errors.holderAddress && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.holderAddress}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="studentName"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Student Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      id="studentName"
                      name="studentName"
                      value={formData.studentName}
                      onChange={handleInputChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.studentName
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="John Doe"
                    />
                  </div>
                  {errors.studentName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.studentName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="studentEmail"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Student Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      id="studentEmail"
                      name="studentEmail"
                      value={formData.studentEmail}
                      onChange={handleInputChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.studentEmail
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="john@example.com"
                    />
                  </div>
                  {errors.studentEmail && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.studentEmail}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Credential Details */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-gray-900">
                Credential Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label
                    htmlFor="title"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Credential Title *
                  </label>
                  <div className="relative">
                    <Award className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.title ? "border-red-300" : "border-gray-300"
                      }`}
                      placeholder={
                        selectedType
                          ? `${selectedType.label} in...`
                          : "Enter credential title"
                      }
                    />
                  </div>
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Description
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <textarea
                      id="description"
                      name="description"
                      rows={3}
                      value={formData.description}
                      onChange={handleInputChange}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Brief description of the credential..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Course Information */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-gray-900">
                Course Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="courseName"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Course Name *
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      id="courseName"
                      name="courseName"
                      value={formData.courseName}
                      onChange={handleInputChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.courseName ? "border-red-300" : "border-gray-300"
                      }`}
                      placeholder="Computer Science"
                    />
                  </div>
                  {errors.courseName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.courseName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="courseCode"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Course Code
                  </label>
                  <input
                    type="text"
                    id="courseCode"
                    name="courseCode"
                    value={formData.courseCode}
                    onChange={handleInputChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="CS101"
                  />
                </div>

                <div>
                  <label
                    htmlFor="completionDate"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Completion Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="date"
                      id="completionDate"
                      name="completionDate"
                      value={formData.completionDate}
                      onChange={handleInputChange}
                      className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.completionDate
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                    />
                  </div>
                  {errors.completionDate && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.completionDate}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="grade"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Grade/Score
                  </label>
                  <input
                    type="text"
                    id="grade"
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="A+, 95%, etc."
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="credits"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Credits
                  </label>
                  <input
                    type="number"
                    id="credits"
                    name="credits"
                    value={formData.credits}
                    onChange={handleInputChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="3"
                  />
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-gray-900">
                Skills Learned
              </h2>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={handleSkillKeyPress}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter a skill and press Enter"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
              {formData.skillsLearned.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.skillsLearned.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Additional Notes */}
            <div>
              <label
                htmlFor="additionalNotes"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Additional Notes
              </label>
              <textarea
                id="additionalNotes"
                name="additionalNotes"
                rows={4}
                value={formData.additionalNotes}
                onChange={handleInputChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any additional information about this credential..."
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate("/institution/dashboard")}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Issuing...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Send className="h-4 w-4 mr-2" />
                    Issue Credential
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default IssueCredentialPage;
