/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useForm, type SubmitHandler, type FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, UserCheck } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useLoginMutation } from "@/redux/features/auth/auth.api";
import { setUser } from "@/redux/features/auth/auth.slice";
import { useDispatch } from "react-redux";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getRoleBasedPathPrefix } from "@/hooks/useSidebarLinks";
// import { config } from "@/config";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || null;

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    try {
      const res = await login(
        data as { email: string; password: string },
      ).unwrap();
      if (res.success) {
        toast.success("Logged in successfully!");
        if (res.data?.user) dispatch(setUser(res.data.user));
        const userRole = res.data?.user?.role;
        const targetFrom =
          from && from !== "/" && from !== "/login" && from !== "/register"
            ? from
            : null;
        const redirectPath =
          targetFrom || `${getRoleBasedPathPrefix(userRole)}/dashboard`;
        navigate(redirectPath, { replace: true });
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Login failed. Please try again.");
      if (err.data.message === "User is not verified!!") {
        navigate("/verify", { state: { email: data.email }, replace: true });
      }
    }
  };

  return (
    <Card className='border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm'>
      <CardContent className='p-6'>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <div className='relative'>
                      <Mail className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                      <Input
                        placeholder='john@example.com'
                        {...field}
                        className='pl-9'
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='password'
              render={({ field }) => (
                <FormItem>
                  <div className='flex justify-between items-center'>
                    <FormLabel>Password</FormLabel>
                    <Link
                      to='/forgot-password'
                      className='text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline'>
                      Forgot Password?
                    </Link>
                  </div>
                  <FormControl>
                    <div className='relative'>
                      <Lock className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder='••••••••'
                        {...field}
                        className='pl-9 pr-10'
                      />
                      <button
                        type='button'
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword(!showPassword)}
                        className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400'>
                        {showPassword ? (
                          <EyeOff className='w-4 h-4' />
                        ) : (
                          <Eye className='w-4 h-4' />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type='submit' className='w-full mt-6!' disabled={isLoading}>
              {isLoading ? (
                <Loader2 className='w-4 h-4 animate-spin mr-2' />
              ) : (
                <ArrowRight className='w-4 h-4 mr-2' />
              )}
              {isLoading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </Form>

        {/* <div className='relative my-6'>
          <div className='absolute inset-0 flex items-center'>
            <div className='w-full border-t border-gray-300 dark:border-gray-600'></div>
          </div>
          <div className='relative flex justify-center text-xs uppercase'>
            <span className='bg-white/80 dark:bg-gray-800/80 px-2 text-gray-500 dark:text-gray-400'>
              Or continue with
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button
            variant='outline'
            className='w-full hover:bg-gray-50 dark:hover:bg-gray-700'
            disabled={isLoading}
            onClick={() =>
              window.open(`${config.baseApiUrl}/auth/google`, "_self")
            }>
            <svg className='w-4 h-4 mr-2' viewBox='0 0 24 24'>
              <path
                fill='currentColor'
                d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
              />
              <path
                fill='currentColor'
                d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
              />
              <path
                fill='currentColor'
                d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
              />
              <path
                fill='currentColor'
                d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
              />
            </svg>
            Google
          </Button>
          
           <Button
            variant='outline'
            className='w-full hover:bg-blue-50 dark:hover:bg-blue-900/20'
            disabled={isLoading}
            onClick={() => toast.info("Facebook Login coming soon!")}
            >
            <svg className='w-4 h-4 mr-2 text-blue-600' fill="currentColor" viewBox="0 0 24 24">
               <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Facebook
          </Button>
        </div> */}

        <div className='mt-5 pt-4 border-t border-gray-200 dark:border-gray-700'>
          <p className='text-xs font-medium text-center text-muted-foreground mb-2.5'>
            Demo Accounts (Quick Fill)
          </p>
          <div className='grid grid-cols-2 gap-2'>
            <Button
              type='button'
              variant='outline'
              className='w-full text-[11px] px-2 h-auto py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800'
              onClick={() => {
                form.setValue("email", "bedonad434@ekuali.com");
                form.setValue("password", "12345@Mn");
                toast.info("Demo Admin credentials filled");
              }}>
              <UserCheck className='w-3 h-3 mr-1 shrink-0' />
              Admin
            </Button>
            <Button
              type='button'
              variant='outline'
              className='w-full text-[11px] px-2 h-auto py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800'
              onClick={() => {
                form.setValue("email", "vilicab354@poesd.com");
                form.setValue("password", "12345@Mn");
                toast.info("Demo Customer 1 credentials filled");
              }}>
              <UserCheck className='w-3 h-3 mr-1 shrink-0' />
              Customer 1
            </Button>
            <Button
              type='button'
              variant='outline'
              className='w-full text-[11px] px-2 h-auto py-2 bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800'
              onClick={() => {
                form.setValue("email", "ciweto1555@ekuali.com");
                form.setValue("password", "12345@Mn");
                toast.info("Demo Customer 2 credentials filled");
              }}>
              <UserCheck className='w-3 h-3 mr-1 shrink-0' />
              Customer 2
            </Button>
            <Button
              type='button'
              variant='outline'
              className='w-full text-[11px] px-2 h-auto py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800'
              onClick={() => {
                form.setValue("email", "courier.demo@swiftdrop.app");
                form.setValue("password", "12345@Mn");
                toast.info("Demo Courier credentials filled");
              }}>
              <UserCheck className='w-3 h-3 mr-1 shrink-0' />
              Courier
            </Button>
            <Button
              type='button'
              variant='outline'
              className='col-span-2 w-full text-[11px] px-2 h-auto py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-800'
              onClick={() => {
                form.setValue("email", "manager.dhaka@swiftdrop.app");
                form.setValue("password", "12345@Mn");
                toast.info("Demo Branch Manager (Dhaka Metro) filled");
              }}>
              <UserCheck className='w-3 h-3 mr-1 shrink-0' />
              Branch Manager (Dhaka)
            </Button>
          </div>
        </div>

        <div className='mt-6 text-center text-sm text-gray-600 dark:text-gray-400 space-y-2'>
          <p>
            Don&apos;t have an account?{" "}
            <Link
              to='/register'
              className='font-medium text-blue-600 dark:text-blue-400 hover:underline'>
              Create an account
            </Link>
          </p>
          <p>
            <Link
              to='/'
              className='text-xs text-muted-foreground hover:underline'>
              Back to Home
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
