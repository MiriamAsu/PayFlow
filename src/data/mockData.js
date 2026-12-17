export const mockUser = {
  id: "USR-001",
  name: "Miriam",
  fullName: "Miriam Eyo",
  email: "sapphduch26@gmail.com",
  phone: "+234 8147347658",
};

export const mockWallet = {
  balance: 245680.5,
  income: 580450,
  spending: 334769.5,
};

export const transactions = [
  {
    id: 1,
    name: "John Williams",
    description: "Money received",
    type: "income",
    amount: 25000,
    date: "Today, 10:42 AM",
    status: "Successful",
  },

  {
    id: 2,
    name: "Netflix",
    description: "Entertainment",
    type: "expense",
    amount: 8500,
    date: "Today, 08:15 AM",
    status: "Successful",
  },

  {
    id: 3,
    name: "Sarah Johnson",
    description: "Money sent",
    type: "expense",
    amount: 15000,
    date: "Yesterday, 05:21 PM",
    status: "Successful",
  },

  {
    id: 4,
    name: "Wallet Funding",
    description: "Paystack funding",
    type: "income",
    amount: 100000,
    date: "Aug 24, 02:30 PM",
    status: "Successful",
  },

  {
    id: 5,
    name: "Amazon",
    description: "Shopping",
    type: "expense",
    amount: 32000,
    date: "Aug 23, 11:10 AM",
    status: "Successful",
  },
];