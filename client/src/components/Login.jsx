import React from 'react';
import { useState } from 'react';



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
    const [password, setPassword] = useState("")

    //handles the submission of the login form
    const handleLogin = (e) => {
        //prevents the browserrs default for submission
        e.preventDefault();

        //temporarily verify that react caputredthe input
        console.log("Email", email);
        console.log("password:", password.length > 0)
    };

    
  return (
    

            <div className='w-4/5 h-5/6 rounded-2xl bg-lightc flex flex-col justify-center items-center shadow-2xl p-5'>

                <h1 className='font-impact text-4xl text-borange p-2 text-center'>Welcome Back</h1>

                <p className='text-bold tracking-wide wr text-center p-1'>Login to your CampusKitchen account.</p>


              
                        <form onSubmit={handleLogin} className='w-full flex flex-col gap-2 ' >

                        

                                <label htmlFor="email" >Email:</label>

                                <input type="text" id='email' typeof='email' placeholder='Enter your Email' value={email} onChange={(e) => setEmail(e.target.value)} required 
                                className="w-full bg-lightc text-darkbr rounded-md
                                            px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                            

                            <label htmlFor="password">Password:</label>

                            <input type="text" id='password'  typeof='password' placeholder='Enter your password' value={password} onChange={(e) => setPassword(e.target.value)} required
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>

                            <button type='submit' 
                            className="bg-borange text-lightc font-semibold
                                rounded-md py-3 mt-2 cursor-pointer 
                                hover:bg-darkbr transition-colors"
                                > 

                                Log In 
                            </button>


                        
                        </form>
                        <p className='py-3 text-center '> Don't have an account?{' '}     
                            <button type='button' onClick={onRegister} className='underline'> Sign up </button>
                        </p>
                    </div>
        
                


         

       
  )
}
