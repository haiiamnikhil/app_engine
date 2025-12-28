import React from "react";
import { Shield, Lock, Eye, FileText } from "lucide-react";
import { Card } from "../ui/Card";

const PrivacyPolicyView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-enter pb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
          Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>

      <Card className="p-8 space-y-8">
        <section className="space-y-4">
          <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
            <Shield className="h-6 w-6" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Data Protection
            </h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            We take the protection of your data seriously. All application
            source code, environment variables, and deployment configurations
            are encrypted at rest and in transit using industry-standard
            protocols.
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
            <Eye className="h-6 w-6" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Data Collection
            </h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            We collect only the information necessary to provide our services:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-600 dark:text-gray-300 ml-4">
            <li>Account information (username, email)</li>
            <li>Application metadata and source code</li>
            <li>Deployment logs and metrics</li>
            <li>Usage analytics to improve our platform</li>
          </ul>
        </section>

        <section className="space-y-4">
          <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
            <Lock className="h-6 w-6" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Security Measures
            </h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            Our platform implements robust security measures including:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-600 dark:text-gray-300 ml-4">
            <li>Role-based access control (RBAC)</li>
            <li>Regular security audits</li>
            <li>Automated vulnerability scanning</li>
            <li>Secure container isolation</li>
          </ul>
        </section>

        <section className="space-y-4">
          <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
            <FileText className="h-6 w-6" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Your Rights
            </h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            You have the right to access, correct, or delete your personal data
            at any time. You can manage your account settings directly through
            the dashboard or contact support for assistance with data requests.
          </p>
        </section>
      </Card>
    </div>
  );
};

export default PrivacyPolicyView;
