import { motion, AnimatePresence } from 'framer-motion';
import Backdrop from '../shared/Backdrop';

const dropIn = {
    hidden: {
        y: "-100vh",
        opacity: 0
    },
    visible: {
        y: "0",
        opacity: 1,
        transition: {
            duration: 0.3,
            type: "spring",
            damping: 25,
            stiffness: 500
        }
    },
    exit: {
        y: "100vh",
        opacity: 0,
        transition: {
            duration: 0.2
        }
    }
}

const Modal = ({ handleClose, children, isOpen }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence mode="wait">
            <Backdrop onClick={handleClose}>
                <motion.div
                    className="modal-content bg-white rounded shadow-lg p-0"
                    onClick={(e) => e.stopPropagation()}
                    variants={dropIn}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    style={{
                        position: 'relative',
                        zIndex: 10000,
                        maxWidth: '900px',
                        width: '95%',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}
                >
                    <div className="p-4">
                        {children}
                    </div>
                    <div className="border-top p-3 d-flex justify-content-end">
                        <button 
                            className="btn btn-secondary"
                            onClick={handleClose}
                        >
                            Cerrar
                        </button>
                    </div>
                </motion.div>
            </Backdrop>
        </AnimatePresence>
    );
}

export default Modal;
