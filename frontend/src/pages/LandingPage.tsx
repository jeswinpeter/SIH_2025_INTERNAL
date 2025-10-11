import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Button from "../components/Button";
import {
  Award,
  Shield,
  Users,
  CheckCircle,
  ArrowRight,
  Building2,
  Globe,
  Lock,
} from "lucide-react";

const LandingPage: React.FC = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: Shield,
      title: "Blockchain Security",
      description:
        "Credentials are secured on the blockchain, making them tamper-proof and verifiable.",
    },
    {
      icon: Users,
      title: "Multi-Role Access",
      description:
        "Students, institutions, and verifiers all have tailored experiences.",
    },
    {
      icon: Globe,
      title: "Global Verification",
      description: "Verify credentials instantly from anywhere in the world.",
    },
    {
      icon: Lock,
      title: "Privacy First",
      description: "Your data remains private while maintaining verifiability.",
    },
  ];

  const stats = [
    { label: "Credentials Issued", value: "10,000+" },
    { label: "Verified Institutions", value: "500+" },
    { label: "Countries Supported", value: "50+" },
    { label: "Verification Rate", value: "99.9%" },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Secure Digital</span>{" "}
                  <span className="block text-primary-600 xl:inline">
                    Credentials
                  </span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Issue, verify, and manage academic credentials on the
                  blockchain. Building trust in education through decentralized
                  verification.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    {user ? (
                      <Link to="/dashboard">
                        <Button
                          size="lg"
                          rightIcon={<ArrowRight className="h-5 w-5" />}
                        >
                          Go to Dashboard
                        </Button>
                      </Link>
                    ) : (
                      <Link to="/login">
                        <Button
                          size="lg"
                          rightIcon={<ArrowRight className="h-5 w-5" />}
                        >
                          Connect Wallet
                        </Button>
                      </Link>
                    )}
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link to="/verify">
                      <Button variant="outline" size="lg">
                        Verify Credential
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
          <div className="h-56 w-full bg-gradient-to-br from-primary-400 to-primary-600 sm:h-72 md:h-96 lg:w-full lg:h-full flex items-center justify-center">
            <Award className="h-32 w-32 text-white opacity-80" />
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-primary-600">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Trusted by educators worldwide
            </h2>
            <p className="mt-3 text-xl text-primary-200 sm:mt-4">
              Join thousands of institutions using blockchain credentials
            </p>
          </div>
          <dl className="mt-10 text-center sm:max-w-3xl sm:mx-auto sm:grid sm:grid-cols-4 sm:gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="order-2 mt-2 text-lg leading-6 font-medium text-primary-200">
                  {stat.label}
                </dt>
                <dd className="order-1 text-5xl font-extrabold text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-primary-600 font-semibold tracking-wide uppercase">
              Features
            </h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need for digital credentials
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
              From issuance to verification, our platform provides all the tools
              needed for secure credential management.
            </p>
          </div>

          <div className="mt-10">
            <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
              {features.map((feature) => (
                <div key={feature.title} className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white">
                      <feature.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">
                      {feature.title}
                    </p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    {feature.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              How it works
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Simple steps for institutions and students
            </p>
          </div>

          <div className="mt-12">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mx-auto">
                  <Building2 className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  1. Institution Registration
                </h3>
                <p className="mt-2 text-base text-gray-500">
                  Educational institutions register and get verified to issue
                  credentials.
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mx-auto">
                  <Award className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  2. Credential Issuance
                </h3>
                <p className="mt-2 text-base text-gray-500">
                  Institutions issue digital credentials directly to students'
                  wallets.
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mx-auto">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  3. Instant Verification
                </h3>
                <p className="mt-2 text-base text-gray-500">
                  Anyone can verify credentials instantly using our verification
                  tool.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-50">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:py-16 sm:px-6 lg:py-20 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Ready to issue digital credentials?
              </h2>
              <p className="mt-3 max-w-3xl text-lg text-gray-500">
                Join our platform as an institution and start issuing verifiable
                digital credentials to your students. Secure, trusted, and
                blockchain-verified.
              </p>
              <div className="mt-8 sm:flex">
                <div className="rounded-md shadow">
                  <Link
                    to="/institution/register"
                    className="flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    <Building2 className="h-5 w-5 mr-2" />
                    Register Institution
                  </Link>
                </div>
                <div className="mt-3 sm:mt-0 sm:ml-3">
                  <Link
                    to="/verify"
                    className="flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200"
                  >
                    Verify Credentials
                  </Link>
                </div>
              </div>
            </div>
            <div className="mt-8 lg:mt-0">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Benefits for Institutions
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-gray-700">
                      Blockchain-secured credentials
                    </span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-gray-700">Instant verification</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-gray-700">Fraud prevention</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-gray-700">Global recognition</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                    <span className="text-gray-700">Analytics dashboard</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA Section */}
      <div className="bg-primary-600">
        <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            <span className="block">Ready to get started?</span>
            <span className="block">Connect your wallet today.</span>
          </h2>
          <p className="mt-4 text-lg leading-6 text-primary-200">
            Join the future of digital credentials with blockchain security.
          </p>
          <div className="mt-8">
            {user ? (
              <Link to="/dashboard">
                <Button variant="secondary" size="lg">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Connect Wallet
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
