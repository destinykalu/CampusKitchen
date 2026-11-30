import React from 'react'
import Login from './Login'
import Registration from './Registration'
import { useState } from 'react'


export default function AuthPanel({isOpen, onClose}) {

    const [authMode, setAuthMode] = useState('login');


  return (
     <div
        inert={!isOpen}
        /*
            prvents the users from interacting with the login screen while its closed 
            fixed inset-0 z-50 allows the screen to show up on top of the getstrated page
            */
        className={`fixed inset-0 z-50 h-screen w-screen
            flex flex-col justify-center items-center
            bg-darkb/60 transition-transform duration-500
            ease-in-out motion-reduce:transition-none
            ${isOpen ? "translate-y-0" : "translate-y-full"}`}

    >
         <button onClick={onClose} className='absolute top-6 right-10 text-lightc cursor-pointer ' aria-label='Close Login' >
                &times;
            </button>
        {/** Shared container for forms */}
        <div className='  max-h-[85dvh] overflow-y-auto w-2/3 h-5/6 rounded-2xl bg-darkbr flex flex-col justify-center items-center shadow-2xl '>
           {authMode === "login" ? (
                <Login 
                    onRegister = {() => setAuthMode("register")}
                /> 

            ): (
                <Registration 
                    onLogin = {() => setAuthMode("login")}
                />)}

        </div>
        </div>
        
  )
}
