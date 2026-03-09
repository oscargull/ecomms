import { motion } from 'framer-motion';
import logo_letters from '../../assets/logo_letters.svg';

function AnimatedLogo(){
    return (
        <motion.div
            initial={{ y: -50, opacity: 0}}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 2, type: 'spring'}}
        >
            <img src={logo_letters} alt={"Logo"}/>
        </motion.div>
    );
}

export default AnimatedLogo;


