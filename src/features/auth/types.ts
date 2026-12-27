export type User = {
  id: string;
  provider: 'google' | 'password';
  avatarUrl: string | null;
  role: string;
  name: string;
  email: string;
};

export type Session = {
  token: string;
  user: User;
};

export type AuthMode = 'login' | 'register';
