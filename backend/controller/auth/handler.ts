import { compare } from "bcrypt";
import { getBadRequest, getUnauthorized } from "../../utils/httpErrors";
import {
  generate_jwt,
  get_user,
  update_user_with_temp_password,
  send_admin_email_service,
  send_reset_email_service,
  get_admin_token_user,
  reset_password_service,
  clean_user_object,
} from "./service";
import { getSuccess } from "../../utils/httpResponses";

export async function login(req: any, res: any, next: any) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(getBadRequest("Email and password are required"));
    }

    const user = (await get_user(email)) as any;
    if (!user) {
      throw getUnauthorized("Incorrect email or password");
    }

    if (user.is_admin) {
      throw getUnauthorized("Admins must login with email token")
    }

    const isMatch = await compare(password, user.password);
    if (!isMatch) {
      return next(getUnauthorized("Incorrect email or password"));
    }

    const jwt = generate_jwt(user);
    user.token = jwt

    clean_user_object(user)
    res.json(getSuccess(user));
  } catch (err) {
    next(err);
  }
}

export async function login_with_temp_password(req: any, res: any, next: any) {
  try {
    const { email, temp_password, new_password, confirm_password } = req.body;
    if (!email || !temp_password || !new_password || !confirm_password) {
      return next(getBadRequest());
    }

    // console.log(req)

    if (new_password !== confirm_password) {
      return next(getBadRequest("Passwords do not match"));
    }

    const user = (await get_user(email)) as any;
    if (!user) {
      return next(getUnauthorized("Incorrect email or password"));
    }

    // console.log(user.temp_password, temp_password)
    // console.log(user);

    const isMatch = await compare(temp_password, user.temp_password);
    if (!isMatch) {
      return next(getUnauthorized("Incorrect email or password"));
    }

    await update_user_with_temp_password(user, new_password);

    const jwt = generate_jwt(user);
    user.token = jwt

    clean_user_object(user)
    res.json(getSuccess(user));
  } catch (err) {
    next(err);
  }
}

export async function login_with_admin_token(req: any, res: any, next: any) {
  try {
    const { token, otp } = req.body;
    if (!token || !otp) {
      return next(getBadRequest());
    }

    const user = (await get_admin_token_user(token, otp)) as any;
    if (!user) {
      return next(getUnauthorized("Invalid token"))
    }

    
    const jwt = generate_jwt(user);
    user.token = jwt
    clean_user_object(user)
    res.json(getSuccess(user));
  }
  catch (err) {
    next(err);
  }
}

export async function reset_password(req: any, res: any, next: any) {
  try {
    const { token, new_password, confirm_password } = req.body;
    if (!token || !new_password || !confirm_password) {
      return next(getBadRequest());
    }

    if (new_password !== confirm_password) {
      return next(getBadRequest("Passwords do not match"));
    };

    await reset_password_service(token, new_password);

    res.json(getSuccess());
  }
  catch (err) {
    next(err);
  }
}

export async function get_user_status(req: any, res: any, next: any) {
  try {
    const { email } = req.body;
    if (!email) {
      return next(getBadRequest());
    }

    const user = (await get_user(email)) as any;
    if (!user) {
      return res.json(
        getSuccess({
          exists: false,
          temp_password: false,
          is_admin: false,
        }),
      );
    }

    res.json(
      getSuccess({
        exists: true,
        temp_password: user?.temp_password ? true : false,
        is_admin: user?.is_admin ? true : false,
      }),
    );
  } catch (err) {
    next(err);
  }
}

export async function send_admin_email(req: any, res: any, next: any) {
  const email = req.body.email;
  if (!email) {
    return next(getBadRequest());
  }

  const token = await send_admin_email_service(email)

  res.json(getSuccess(token));
}

export async function send_reset_email(req: any, res: any, next: any) {
  const email = req.body.email;
  if (!email) {
    return next(getBadRequest());
  }

  await send_reset_email_service(email)

  res.json(getSuccess());
}
