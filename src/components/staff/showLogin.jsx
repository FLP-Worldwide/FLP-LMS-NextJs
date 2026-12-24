import { Typography } from "antd";

/** After a login was created: whether it was emailed, and the login itself in case it was not. */
export function showLogin(modal, title, login) {
  modal[login.emailed ? "success" : "warning"]({
    title,
    content: (
      <div className="space-y-2">
        <p>
          {login.emailed
            ? login.message
            : `The login was not emailed. ${login.message || ""} Please pass it on yourself:`}
        </p>
        <div>
          Email: <Typography.Text copyable>{login.username}</Typography.Text>
        </div>
        <div>
          Password: <Typography.Text copyable>{login.password}</Typography.Text>
        </div>
        <p className="text-gray-500">They are asked to choose their own password after logging in.</p>
      </div>
    ),
  });
}
