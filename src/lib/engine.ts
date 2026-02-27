export interface ConversionContext {
  content: string;
  sourceProvider: string;
  targetProvider: string;
}

type ProviderConverter = (content: string) => string;

interface Converters {
  [fromTo: string]: ProviderConverter;
}

const converters: Converters = {
  "aws-azure": (content: string) => {
    return content
      .replace(/aws_instance/g, "azurerm_linux_virtual_machine")
      .replace(/aws_vpc/g, "azurerm_virtual_network")
      .replace(/aws_subnet/g, "azurerm_subnet")
      .replace(/ami\s*=/g, 'size = "Standard_B1s"\n  # ami original mapped ->')
      .replace(/region\s*=/g, 'location =')
      .replace(/aws/g, "azurerm") + '\n\n# Auto-converted from AWS to Azure';
  },
  "aws-gcp": (content: string) => {
    return content
      .replace(/aws_instance/g, "google_compute_instance")
      .replace(/aws_vpc/g, "google_compute_network")
      .replace(/aws_subnet/g, "google_compute_subnetwork")
      .replace(/ami\s*=/g, 'machine_type = "e2-micro"\n  # ami original mapped ->')
      .replace(/region\s*=/g, 'region =')
      .replace(/aws/g, "google") + '\n\n# Auto-converted from AWS to GCP';
  },
  "azure-aws": (content: string) => {
    return content
      .replace(/azurerm_linux_virtual_machine/g, "aws_instance")
      .replace(/azurerm_virtual_network/g, "aws_vpc")
      .replace(/azurerm_subnet/g, "aws_subnet")
      .replace(/location\s*=/g, 'region =')
      .replace(/size\s*=/g, 'instance_type ="t2.micro"\n  # size original mapped ->')
      .replace(/azurerm/g, "aws") + '\n\n# Auto-converted from Azure to AWS';
  },
  "azure-gcp": (content: string) => {
    return content
      .replace(/azurerm_linux_virtual_machine/g, "google_compute_instance")
      .replace(/azurerm_virtual_network/g, "google_compute_network")
      .replace(/azurerm_subnet/g, "google_compute_subnetwork")
      .replace(/location\s*=/g, 'region =')
      .replace(/size\s*=/g, 'machine_type ="e2-micro"\n  # size original mapped ->')
      .replace(/azurerm/g, "google") + '\n\n# Auto-converted from Azure to GCP';
  },
  "gcp-aws": (content: string) => {
    return content
      .replace(/google_compute_instance/g, "aws_instance")
      .replace(/google_compute_network/g, "aws_vpc")
      .replace(/google_compute_subnetwork/g, "aws_subnet")
      .replace(/machine_type\s*=/g, 'instance_type = "t2.micro"\n  # machine_type original mapped ->')
      .replace(/google/g, "aws") + '\n\n# Auto-converted from GCP to AWS';
  },
  "gcp-azure": (content: string) => {
    return content
      .replace(/google_compute_instance/g, "azurerm_linux_virtual_machine")
      .replace(/google_compute_network/g, "azurerm_virtual_network")
      .replace(/google_compute_subnetwork/g, "azurerm_subnet")
      .replace(/machine_type\s*=/g, 'size = "Standard_B1s"\n  # machine_type original mapped ->')
      .replace(/region\s*=/g, 'location =')
      .replace(/google/g, "azurerm") + '\n\n# Auto-converted from GCP to Azure';
  }
};

export class ConversionEngine {
  process(context: ConversionContext): string {
    const { sourceProvider, targetProvider, content } = context;
    const key = `${sourceProvider}-${targetProvider}`;

    if (sourceProvider === targetProvider) {
      return content;
    }

    const converter = converters[key];
    if (converter) {
      return converter(content);
    }

    return `# Engine does not support ${sourceProvider} to ${targetProvider} yet.\n\n${content}`;
  }
}
