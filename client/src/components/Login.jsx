import React from 'react';
import { useState } from 'react';
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";



//recieves two props from the parent component
// Use a ternary operator to dynamically change the Tailwind class
// based on the value of isOpen.
//
// If true: translate-y-0 moves the login screen into view.
// If false: translate-y-full moves it below the viewport.
//
// transition-transform animates the change in position.
// duration-500 makes the transition last 500 milliseconds.
// ease-in-out creates a smooth start and finish.
// motion-reduce:transition-none respects reduced-motion preferences.
export default function Login({ onRegister }) { 
    //stores email and password of the user
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    // Access shared authentication functionality.
    const { login } = useAuth();

    // Enable page navigation.
    const navigate = useNavigate();

    // Track login request progress.
    const [isLoading, setIsLoading] = useState(false);

    // Store login errors.
    const [error, setError] = useState("");

    //handles the submission of the login form
   
    const handleLogin = async (e) => {

        // Prevent the browser from refreshing.
        e.preventDefault();

        if (isLoading) return;

        setError("");

        // Validate required credentials.
        if (!email.trim() || !password) {

            setError("Please enter your email and password.");
            return;
        }

        setIsLoading(true);

        try {

            // Authenticate through AuthContext.
            await login(email, password);

            // Clear the password from component state.
            setPassword("");

            // Navigate to the authenticated dashboard.
            navigate("/dashboard", { replace: true });

        } catch (error) {

            setError(error.message || "Unable to log in.");

        } finally {

            setIsLoading(false);
        }
    };

    
  return (
    

            <div className='w-4/5 h-5/6 rounded-2xl bg-lightc flex flex-col justify-center items-center shadow-2xl p-5'>

                <h1 className='font-impact text-4xl text-borange p-2 text-center'>Welcome Back</h1>

                <p className='text-bold tracking-wide wr text-center p-1'>Login to your CampusKitchen account.</p>


              
                        <form onSubmit={handleLogin} className='w-full flex flex-col gap-2 ' >

                        

                                <label htmlFor="email" >Email:</label>

                                <input type="email" id='email' placeholder='Enter your Email' value={email} onChange={(e) => setEmail(e.target.value)} required 
                                className="w-full bg-lightc text-darkbr rounded-md
                                            px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                            

                            <label htmlFor="password">Password:</label>

                            <input type="password" id='password'  placeholder='Enter your password' value={password} onChange={(e) => setPassword(e.target.value)} required
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>

                            {/* Display any login errors. */}
                            {error && (
                                <p role="alert" className="text-red-600 text-sm">
                                    {error}
                                </p>
                            )}

                            {/* Disable the button while the login request is processing. */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="bg-borange text-lightc font-semibold
                                    rounded-md py-3 mt-2 cursor-pointer
                                    hover:bg-darkbr transition-colors
                                    disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? "Logging in..." : "Log In"}
                            </button>

                        
                        </form>
                        <p className='py-3 text-center '> Don't have an account?{' '}     
                            <button type='button' onClick={onRegister} className='underline'> Sign up </button>
                        </p>
                    </div>
        
                


         

       
  )
}
