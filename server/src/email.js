import nodemailer from 'nodemailer';
let transporter=null;
if(process.env.SMTP_HOST && process.env.SMTP_USER){
 transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:false,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
}
export async function sendMail(to,subject,text){
 if(!transporter) return;
 try{await transporter.sendMail({from:process.env.MAIL_FROM,to,subject,text});}catch(err){console.error('Email failed:',err.message);}
}
