# Contribute Kyma Community Modules

You want to develop and contribute a community module to the Kyma ecosystem.

## Context

Community modules are open-source extensions available to any Kyma user. They are self-managed and are not subject to the Service Level Agreement (SLA).

> [!NOTE]
> If you are building a production-grade feature delivered as part of the official SAP BTP, Kyma runtime offering, see the [Contribute Kyma Managed Modules](https://github.tools.sap/kyma/documentation/blob/main/docs/modularization/01-managed-module-contribution-guide.md) guide instead.

## Procedure

Follow these steps to contribute a community module to SAP BTP, Kyma runtime.

1. Design your module.

   Define your module's Kubernetes operator, Custom Resource Definition (CRD), and module boundaries by following [Module Design Guidelines: API Design](https://github.com/kyma-project/lifecycle-manager/blob/main/docs/contributor/16-module-design-guidelines.md).

   At this stage, you must make key decisions regarding:

   - Operator architecture and reconciliation logic
   - CRD structure and versioning strategy
   - Module status reporting and dependency handling

2. Develop your module.

   Build your module's Kubernetes operator by applying [Module Development Guidelines](https://github.com/kyma-project/lifecycle-manager/blob/main/docs/contributor/17-module-development-guidelines.md).

3. Generate a ModuleTemplate custom resource (CR).

   Create a `moduletemplate.yaml` file using modulectl. Follow the [Generate a ModuleTemplate Custom Resource](https://github.com/kyma-project/modulectl/blob/main/docs/contributor/generate-moduletemplate.md) guide.

4. Test your module in isolation.

   a. Test your module's functional correctness in a cluster of your choice, for example, Kubernetes, Gardener, or Kyma runtime.

   b. Test your module CR's state handling and make sure it does not report an `Error`.

   c. Test upgrades of your module's operator by applying a new version of your `module-config.yaml` over the previous version.

   d. Test your module's deletion and make sure deletion does not complete while the module's resources still exist.

5. Submit a pull request (PR).

   a. Your module is in a target registry. Update your ModuleTemplate to include the correct registry reference.

   b. Fork the [`/community-modules`](https://github.com/kyma-project/community-modules) repository and open a PR with your module folder including your ModuleTemplate.

## Related Information

- [Module Design Guidelines: API Design](https://github.com/kyma-project/lifecycle-manager/blob/main/docs/contributor/16-module-design-guidelines.md)
- [Module Development Guidelines](https://github.com/kyma-project/lifecycle-manager/blob/main/docs/contributor/17-module-development-guidelines.md)
- [Kyma Modularization Overview](https://github.com/kyma-project/community/tree/main/concepts/modularization)
