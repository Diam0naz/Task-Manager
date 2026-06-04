import { ethers, BrowserProvider, Contract } from "ethers";

export const CONTRACT_ADDRESS = "0xE5f18DF33d7fDB6544920B7074ca0F855B9f3A30";

export const ABI = [
  "function createTask(string title, string description, uint256 deadline, uint8 priority) external returns (uint256)",
  "function getTask(uint256 taskId) external view returns (tuple(uint256 id, string title, string description, bool completed, address owner, uint256 deadline, uint8 priority))",
  "function updateTask(uint256 taskId, string newTitle, string newDescription) external",
  "function toggleCompletion(uint256 taskId) external",
  "function deleteTask(uint256 taskId) external",
  "function getTotalTasks() external view returns (uint256)",
  "function getAllTasks() external view returns (tuple(uint256 id, string title, string description, bool completed, address owner, uint256 deadline, uint8 priority)[])",
  "event TaskCreated(uint256 indexed taskId, string title)",
  "event TaskUpdated(uint256 indexed taskId)",
  "event TaskDeleted(uint256 indexed taskId)",
  "event TaskStatusChanged(uint256 indexed taskId, bool completed)",
];

export type Priority = 0 | 1 | 2;
export const PriorityLabel: Record<Priority, string> = {
  0: "LOW",
  1: "MEDIUM",
  2: "HIGH",
};

export interface Task {
  id: bigint;
  title: string;
  description: string;
  completed: boolean;
  owner: string;
  deadline: bigint;
  priority: Priority;
}

export async function getProvider(): Promise<BrowserProvider> {
  if (!window.ethereum) throw new Error("MetaMask not found");
  return new ethers.BrowserProvider(window.ethereum);
}

export async function getContract(withSigner = false): Promise<Contract> {
  const provider = await getProvider();
  if (withSigner) {
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  }
  return new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
}