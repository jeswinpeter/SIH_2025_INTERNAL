import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building,
  Mail,
  Globe,
  MapPin,
  User,
  FileText,
  Upload,
  Save,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import institutionService from "../services/institution.service";
import { Institution } from "../types";
import { toast } from "react-hot-toast";

interface FormData {
  name: string;
  email: string;
  website: string;
  description: string;
  address: string;
  contactPerson: string;
  logo: string;
}

const InstitutionProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    website: "",
    description: "",
    address: "",
    contactPerson: "",
    logo: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (institution) {
      const newFormData = {
        name: institution.name || "",
        email: institution.email || "",
        website: institution.website || "",
        description: institution.description || "",
        address: institution.address || "",
        contactPerson: institution.contactPerson || "",
        logo: institution.logo || "",
      };
      setFormData(newFormData);
    }
  }, [institution]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const profileData = await institutionService.getProfile();
      setInstitution(profileData);
    } catch (error: any) {
      console.error("Failed to load profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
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

    if (
      formData.logo &&
      !/^https?:\/\/.+\.(jpg|jpeg|png|gif|svg)$/i.test(formData.logo)
    ) {
      newErrors.logo = "Logo must be a valid image URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      setHasChanges(
        JSON.stringify(newData) !==
          JSON.stringify({
            name: institution?.name || "",
            email: institution?.email || "",
            website: institution?.website || "",
            description: institution?.description || "",
            address: institution?.address || "",
            contactPerson: institution?.contactPerson || "",
            logo: institution?.logo || "",
          })
      );
      return newData;
    });

    // Clear error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      // Prepare data for submission, only include changed fields
      const updateData: Partial<Institution> = {};

      if (formData.name !== institution?.name) updateData.name = formData.name;
      if (formData.email !== institution?.email)
        updateData.email = formData.email;
      if (formData.website !== institution?.website)
        updateData.website = formData.website || undefined;
      if (formData.description !== institution?.description)
        updateData.description = formData.description || undefined;
      if (formData.address !== institution?.address)
        updateData.address = formData.address || undefined;
      if (formData.contactPerson !== institution?.contactPerson)
        updateData.contactPerson = formData.contactPerson;
      if (formData.logo !== institution?.logo)
        updateData.logo = formData.logo || undefined;

      if (Object.keys(updateData).length === 0) {
        toast.success("No changes to save");
        return;
      }

      const updatedInstitution = await institutionService.updateProfile(
        updateData
      );
      setInstitution(updatedInstitution);
      setHasChanges(false);

      toast.success("Profile updated successfully!");
    } catch (error: any) {
      console.error("Update profile error:", error);
      toast.error(error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleRequestAuthorization = async () => {
    try {
      await institutionService.requestAuthorization();
      toast.success("Authorization requested successfully!");
      // Reload profile to get updated authorization status
      await loadProfile();
    } catch (error: any) {
      console.error("Request authorization error:", error);
      toast.error(error.message || "Failed to request authorization");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/institution/dashboard")}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Dashboard
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Institution Profile
              </h1>
              <p className="text-gray-600">
                Manage your institution information and settings
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {institution?.isAuthorized ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Authorized
                </span>
              ) : (
                <button
                  onClick={handleRequestAuthorization}
                  className="inline-flex items-center px-4 py-2 border border-orange-300 rounded-md shadow-sm text-sm font-medium text-orange-700 bg-orange-50 hover:bg-orange-100"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Request Authorization
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg">
          {/* Institution Info Header */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center">
              {formData.logo ? (
                <img
                  src={formData.logo}
                  alt={formData.name}
                  className="h-12 w-12 rounded-lg object-cover mr-4"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
              ) : (
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <Building className="h-6 w-6 text-blue-600" />
                </div>
              )}
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {formData.name || "Institution Name"}
                </h2>
                <p className="text-gray-600">{formData.email}</p>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Basic Information
              </h3>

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
                      placeholder="Enter institution name"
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
                    Email Address *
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
                      placeholder="institution@example.com"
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
                        errors.contactPerson
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="Primary contact person"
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
                    Website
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
                      placeholder="https://www.yourwebsite.com"
                    />
                  </div>
                  {errors.website && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.website}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Address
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
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">
                Additional Information
              </h3>

              <div>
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
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Brief description of your institution..."
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="logo"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Logo URL
                </label>
                <div className="relative">
                  <Upload className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="url"
                    id="logo"
                    name="logo"
                    value={formData.logo}
                    onChange={handleInputChange}
                    className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.logo ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
                {errors.logo && (
                  <p className="mt-1 text-sm text-red-600">{errors.logo}</p>
                )}
              </div>
            </div>

            {/* Institution Stats */}
            {institution && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Institution Information
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Registration Date</p>
                      <p className="font-medium">
                        {new Date(institution.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Authorization Status</p>
                      <p
                        className={`font-medium ${
                          institution.isAuthorized
                            ? "text-green-600"
                            : "text-orange-600"
                        }`}
                      >
                        {institution.isAuthorized ? "Authorized" : "Pending"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Wallet Address</p>
                      <p className="font-mono text-xs">
                        {institution.walletAddress.slice(0, 6)}...
                        {institution.walletAddress.slice(-4)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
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
                disabled={saving || !hasChanges}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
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

export default InstitutionProfilePage;
