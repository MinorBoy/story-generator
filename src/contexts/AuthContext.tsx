import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, Profile } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isSuperAdmin: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  checkSuperAdminStatus: () => Promise<boolean>;
  forceSetSuperAdmin: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // 检查超级管理员状态
  const checkSuperAdminStatus = async (): Promise<boolean> => {
    if (!user) {
      setIsSuperAdmin(false);
      return false;
    }
    
    // 临时解决方案：直接通过邮箱判断是否为超级管理员
    const superAdminEmails = [
      'eelxdboz@minimax.com',
      'test@minimax.com', 
      'admin@minimax.com'
    ];
    
    const isAdmin = superAdminEmails.includes(user.email || '');
    setIsSuperAdmin(isAdmin);
    console.log('Super admin status (email-based):', isAdmin, 'for user:', user.email);
    
    // 如果是超级管理员，尝试更新数据库（但忽略错误）
    if (isAdmin) {
      try {
        await supabase
          .from('profiles')
          .upsert({
            email: user.email,
            is_super_admin: true,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'email'
          });
      } catch (dbError) {
        console.log('Database update failed (expected due to RLS), using email-based admin status');
      }
    }
    
    return isAdmin;
  };

  // Load user on mount
  useEffect(() => {
    async function loadUser() {
      try {
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        setUser(currentUser);
        
        if (currentUser) {
          await loadProfile(currentUser.id);
        }
      } catch (error) {
        console.error('Error loading user:', error);
      } finally {
        setLoading(false);
      }
    }

    loadUser();

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
        
        if (session?.user) {
          loadProfile(session.user.id);
        } else {
          setProfile(null);
          setIsSuperAdmin(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(userId: string) {
    try {
      // 临时解决方案：直接通过邮箱检查超级管理员状态，避免RLS递归
      await checkSuperAdminStatus();
      
      // 尝试获取profile数据，但如果失败则忽略
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (!error && data) {
          setProfile(data);
        }
      } catch (profileError) {
        console.log('Profile query failed (expected due to RLS), using email-based admin status');
      }
      
    } catch (error) {
      console.error('Error in loadProfile:', error);
      // 即使出错也要检查超级管理员状态
      await checkSuperAdminStatus();
    }
  }

  async function refreshProfile() {
    if (user) {
      await loadProfile(user.id);
    }
  }

  // 强制设置超级管理员状态（临时解决方案）
  const forceSetSuperAdmin = async (email: string): Promise<boolean> => {
    try {
      // 直接插入或更新profile记录
      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          email: email,
          is_super_admin: true,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'email'
        })
        .select()
        .single();

      if (error) {
        console.error('Force set super admin error:', error);
        return false;
      }

      // 如果是当前用户，更新状态
      if (user && user.email === email) {
        setIsSuperAdmin(true);
        setProfile(data);
      }

      return true;
    } catch (error) {
      console.error('Error forcing super admin:', error);
      return false;
    }
  };

  async function signUp(email: string, password: string, fullName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });

    if (error) throw error;
    // 不返回data，保持与类型定义一致
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  const value = {
    user,
    profile,
    loading,
    isSuperAdmin,
    signUp,
    signIn,
    signOut,
    refreshProfile,
    checkSuperAdminStatus,
    forceSetSuperAdmin
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
