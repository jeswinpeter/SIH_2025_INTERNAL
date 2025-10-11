import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building,
  Mail,
  Globe,
  MapPin,
  User,
  FileText,
  Upload,
  CheckCircle,
  AlertCircle,
  Shield,
  Award,
  X,
  Info,
} from "lucide-react";
import institutionService from "../services/institution.service";
import { toast } from "react-hot-toast";

interface FormData {
  name: string;
  email: string;
  website: string;
  description: string;
  address: string;
  contactPerson: string;
  logo: string;
  // Verification fields
  accreditationBody: string;
  accreditationNumber: string;
  registrationNumber: string;
  taxId: string;
}

interface DocumentUpload {
  id: string;
  type: string;
  name: string;
  file: File | null;
  url: string;
  required: boolean;
  description: string;
  status: "pending" | "uploading" | "uploaded" | "error";
}

const VERIFICATION_DOCUMENTS = [
  {
    type: "accreditation",
    name: "Accreditation Certificate",
    description: "Official accreditation from recognized educational authority",
    required: true,
  },
  {
    type: "license",
    name: "Educational License",
    description: "License to operate as an educational institution",
    required: true,
  },
  {
    type: "registration",
    name: "Business Registration",
    description: "Government registration certificate",
    required: true,
  },
  {
    type: "tax_exempt",
    name: "Tax Exemption Certificate",
    description: "Tax-exempt status (if applicable)",
    required: false,
  },
];

const EnhancedInstitutionRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    website: "",
    description: "",
    address: "",
    contactPerson: "",
    logo: "",
    accreditationBody: "",
    accreditationNumber: "",
    registrationNumber: "",
    taxId: "",
  });
  const [documents, setDocuments] = useState<DocumentUpload[]>(
    VERIFICATION_DOCUMENTS.map((doc, index) => ({
      id: index.toString(),
      type: doc.type,
      name: doc.name,
      file: null,
      url: "",
      required: doc.required,
      description: doc.description,
      status: "pending",
    }))
  );
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const validateStep1 = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Institution name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.contactPerson.trim()) {
      newErrors.contactPerson = "Contact person is required";
    }

    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website =
        "Website must be a valid URL (include http:// or https://)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.accreditationBody.trim()) {
      newErrors.accreditationBody = "Accreditation body is required";
    }

    if (!formData.accreditationNumber.trim()) {
      newErrors.accreditationNumber = "Accreditation number is required";
    }

    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = "Registration number is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const requiredDocs = documents.filter((doc) => doc.required);
    const uploadedRequiredDocs = requiredDocs.filter(
      (doc) => doc.file || doc.url
    );

    if (uploadedRequiredDocs.length < requiredDocs.length) {
      toast.error("Please upload all required documents");
      return false;
    }

    return true;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileUpload = (docId: string, file: File) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId ? { ...doc, file, status: "uploaded" as const } : doc
      )
    );
  };

  const handleFileRemove = (docId: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? { ...doc, file: null, url: "", status: "pending" as const }
          : doc
      )
    );
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    } else if (currentStep === 3 && validateStep3()) {
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      return;
    }

    setLoading(true);
    try {
      // First register the institution
      const submitData = {
        name: formData.name,
        email: formData.email,
        contactPerson: formData.contactPerson,
        ...(formData.website && { website: formData.website }),
        ...(formData.description && { description: formData.description }),
        ...(formData.address && { address: formData.address }),
        ...(formData.logo && { logo: formData.logo }),
        // Verification data
        accreditationBody: formData.accreditationBody,
        accreditationNumber: formData.accreditationNumber,
        registrationNumber: formData.registrationNumber,
        ...(formData.taxId && { taxId: formData.taxId }),
      };

      const institution =
        await institutionService.registerInstitutionWithVerification(
          submitData
        );

      // Upload documents (in a real app, this would upload to cloud storage)
      const documentsToUpload = documents
        .filter((doc) => doc.file !== null)
        .map((doc) => ({
          type: doc.type,
          name: doc.name,
          file: doc.file!,
        }));
      if (documentsToUpload.length > 0) {
        await institutionService.uploadVerificationDocuments(
          institution.id,
          documentsToUpload
        );
      }

      toast.success(
        "Institution registration submitted! Your application is under review."
      );
      navigate("/institution/verification-status");
    } catch (error: any) {
      console.error("Registration error:", error);
      toast.error(error.message || "Failed to register institution");
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Basic Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Institution Name *
            </label>
            <div className="relative">
              <Building className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.name ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Enter your institution name"
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Official Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.email ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="institution@example.edu"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contactPerson"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Contact Person *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                id="contactPerson"
                name="contactPerson"
                value={formData.contactPerson}
                onChange={handleInputChange}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.contactPerson ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Primary contact person name"
              />
            </div>
            {errors.contactPerson && (
              <p className="mt-1 text-sm text-red-600">
                {errors.contactPerson}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="website"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Official Website (optional)
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="url"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.website ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="https://www.institution.edu"
              />
            </div>
            {errors.website && (
              <p className="mt-1 text-sm text-red-600">{errors.website}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="address"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Physical Address (optional)
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Institution address"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Description (optional)
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief description of your institution..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Accreditation & Registration Details
        </h2>
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
          <div className="flex">
            <Info className="h-5 w-5 text-blue-400 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">
                Why do we need this information?
              </h3>
              <p className="mt-1 text-sm text-blue-700">
                This information helps us verify your institution's legitimacy
                and accreditation status.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="accreditationBody"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Accreditation Body *
            </label>
            <div className="relative">
              <Shield className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                id="accreditationBody"
                name="accreditationBody"
                value={formData.accreditationBody}
                onChange={handleInputChange}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.accreditationBody
                    ? "border-red-300"
                    : "border-gray-300"
                }`}
                placeholder="e.g., WASC, ABET, AACSB"
              />
            </div>
            {errors.accreditationBody && (
              <p className="mt-1 text-sm text-red-600">
                {errors.accreditationBody}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="accreditationNumber"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Accreditation Number *
            </label>
            <div className="relative">
              <Award className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                id="accreditationNumber"
                name="accreditationNumber"
                value={formData.accreditationNumber}
                onChange={handleInputChange}
                className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.accreditationNumber
                    ? "border-red-300"
                    : "border-gray-300"
                }`}
                placeholder="Your accreditation number"
              />
            </div>
            {errors.accreditationNumber && (
              <p className="mt-1 text-sm text-red-600">
                {errors.accreditationNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="registrationNumber"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Business Registration Number *
            </label>
            <input
              type="text"
              id="registrationNumber"
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleInputChange}
              className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.registrationNumber ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Government registration number"
            />
            {errors.registrationNumber && (
              <p className="mt-1 text-sm text-red-600">
                {errors.registrationNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="taxId"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Tax ID / EIN (optional)
            </label>
            <input
              type="text"
              id="taxId"
              name="taxId"
              value={formData.taxId}
              onChange={handleInputChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Tax identification number"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Document Verification
        </h2>
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">
                Document Requirements
              </h3>
              <p className="mt-1 text-sm text-yellow-700">
                Please upload clear, legible copies of all required documents.
                Accepted formats: PDF, JPG, PNG (max 10MB each).
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {documents.map((doc) => (
            <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center">
                    <h3 className="text-sm font-medium text-gray-900">
                      {doc.name}
                    </h3>
                    {doc.required && (
                      <span className="ml-2 text-xs text-red-600 font-medium">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {doc.description}
                  </p>

                  {doc.file || doc.url ? (
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm text-green-600 flex items-center">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        {doc.file ? doc.file.name : "Document uploaded"}
                      </span>
                      <button
                        onClick={() => handleFileRemove(doc.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2">
                      <label className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer">
                        <Upload className="h-4 w-4 mr-2" />
                        Choose File
                        <input
                          type="file"
                          className="sr-only"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 10 * 1024 * 1024) {
                                toast.error("File size must be less than 10MB");
                                return;
                              }
                              handleFileUpload(doc.id, file);
                            }
                          }}
                        />
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Review & Submit
        </h2>
        <p className="text-gray-600 mb-6">
          Please review your information before submitting your application.
        </p>
      </div>

      <div className="bg-gray-50 rounded-lg p-6 space-y-4">
        <div>
          <h3 className="font-medium text-gray-900">Institution Information</h3>
          <div className="mt-2 text-sm text-gray-600">
            <p>
              <strong>Name:</strong> {formData.name}
            </p>
            <p>
              <strong>Email:</strong> {formData.email}
            </p>
            <p>
              <strong>Contact Person:</strong> {formData.contactPerson}
            </p>
            {formData.website && (
              <p>
                <strong>Website:</strong> {formData.website}
              </p>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-medium text-gray-900">Accreditation Details</h3>
          <div className="mt-2 text-sm text-gray-600">
            <p>
              <strong>Accreditation Body:</strong> {formData.accreditationBody}
            </p>
            <p>
              <strong>Accreditation Number:</strong>{" "}
              {formData.accreditationNumber}
            </p>
            <p>
              <strong>Registration Number:</strong>{" "}
              {formData.registrationNumber}
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-gray-900">Documents Uploaded</h3>
          <div className="mt-2 space-y-1">
            {documents
              .filter((doc) => doc.file || doc.url)
              .map((doc) => (
                <p
                  key={doc.id}
                  className="text-sm text-gray-600 flex items-center"
                >
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  {doc.name}
                </p>
              ))}
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <Info className="h-5 w-5 text-blue-400 mr-2" />
          <div>
            <h3 className="text-sm font-medium text-blue-800">
              What happens next?
            </h3>
            <ul className="mt-1 text-sm text-blue-700 space-y-1">
              <li>
                • Your application will be reviewed by our verification team
              </li>
              <li>• We may contact you for additional information</li>
              <li>• Review typically takes 3-5 business days</li>
              <li>• You'll receive email updates on your application status</li>
              <li>• Once approved, you can start issuing credentials</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg">
          {/* Header */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center">
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                <Building className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Institution Verification
                </h1>
                <p className="mt-2 text-gray-600">
                  Complete our verification process to start issuing trusted
                  credentials
                </p>
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`
                    flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium
                    ${
                      step <= currentStep
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-600"
                    }
                  `}
                  >
                    {step < currentStep ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      step
                    )}
                  </div>
                  {step < 4 && (
                    <div
                      className={`
                      w-16 h-0.5 mx-2
                      ${step < currentStep ? "bg-blue-600" : "bg-gray-200"}
                    `}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>Basic Info</span>
              <span>Accreditation</span>
              <span>Documents</span>
              <span>Review</span>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between px-6 py-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Back
            </button>

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Submit Application
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedInstitutionRegistrationPage;
