const Boton = ({onClick, className,children}) => {

    return(
        <button onClick={onClick} className={`px-4 py-2 rounded-lg font-semibold transition shadow-sm ${className}`} >
            {children}
        </button>
    )
}

export default Boton